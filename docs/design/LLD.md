# Low-Level Design (LLD) — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff. Shapes below are proposed contracts, not approved ones.
> **App name:** `scrollsearch`
> **Companion documents:** `HLD.md`, `UI-DESIGN.md`, `../planning/DECISIONS.md`.

## 1. Purpose

The LLD turns the HLD into implementable detail: repository layout, module responsibilities, state shapes, API contracts, database schema sketches, offline pipeline stages, rendering strategy, testing and observability. It is written so that a future implementation can proceed without re-deciding architecture.

## 2. Repository and module structure

```text
scrollsearch/
  apps/
    web/                     # React + TS + Vite, static build
      src/
        app/                 # app shell, routing, providers
        features/
          universe/          # scene, camera, nodes, edges, picking
          search/            # query UI, filters, results
          passage/           # detail panel / bottom sheet
          list/              # accessible 2D fallback
          saved/             # saved passages
          auth/              # sign-in surface
        shared/
          api/               # typed client, query keys, error mapping
          state/             # Zustand stores
          theme/             # design tokens
          components/        # design-system primitives
          hooks/             # responsive, reduced motion, cancellation
          lib/               # pure helpers
        test/                # unit, integration, a11y, visual fixtures
    worker/                  # Cloudflare Worker API (TypeScript)
      src/
        index.ts             # router bootstrap
        routes/              # /v1/* handlers
        services/            # search, graph, passages, saved
        infrastructure/      # db, storage, auth, embedding provider
        lib/                 # validation, http, errors, cache, rateLimit, cors, requestId
        test/                # unit + integration tests
  packages/
    contracts/               # shared Zod schemas and TypeScript types
    domain/                  # pure domain rules: rights, provenance, relationships
  infra/
    sql/                     # versioned migrations, RLS, grants, verification
    artifacts/               # layout artifact schemas and tooling
  pipelines/
    ingestion/               # offline stages, manifests, checksums
    embeddings/              # offline batch embedding contract
    layout/                  # offline dimensionality reduction and layout
  docs/                      # this documentation set
```

**Ownership rules:** domain rules live in `packages/domain` or the Worker, never inside the renderer; the web client depends on `packages/contracts` only for shapes; no native-only dependency on the web path.

## 3. Shared contracts

All public payloads are defined once in `packages/contracts` with Zod schemas and inferred TypeScript types. Client and Worker both validate against them.

Proposed shapes (exact fields `Open` until signoff):

```ts
// Request
type SearchRequest = {
  query: string;              // non-empty, max length L_open
  filters?: { collection?: string; work?: string; era?: string };
  limit?: number;             // clamped to 1..N_open
  signal?: AbortSignal;       // client only; not serialised
};

// Response - IDs and signals first, no raw vectors
type SearchResponse = {
  requestId: string;
  results: Array<{
    nodeId: string;           // stable
    type: 'passage' | 'concept' | 'work' | 'collection';
    score: number;            // retrieval signal, never "confidence"
    signal: string;           // e.g. 'vector' | 'lexical' | 'hybrid'
    regionId: string;         // for camera targeting
  }>;
  truncated: boolean;
};

type ErrorEnvelope = {
  error: { code: string; message: string; requestId: string; details?: unknown };
};
```

## 4. Frontend detailed design

### 4.1 Component hierarchy

```text
App
 ├─ AppProviders (QueryClient, Theme, Auth)
 ├─ UniverseCanvas
 │   ├─ SceneRoot
 │   │   ├─ InstancedNodes (per node type)
 │   │   ├─ EdgeBatches (typed, simplified)
 │   │   ├─ Labels (progressive, sparse at universe level)
 │   │   ├─ CameraRig (search focus, reset, user orbit)
 │   │   └─ HighlightLayer
 │   └─ SceneControls (search input, filters, reset, view toggle)
 ├─ PassagePanel (desktop side panel / mobile bottom sheet)
 ├─ ListView (accessible alternative, same data)
 ├─ States (Loading / Empty / Error / Offline)
 └─ AuthSurface (sign-in only for saves/admin)
```

### 4.2 State boundaries

| Store | Contents | Rule |
|---|---|---|
| `useGraphStore` (Zustand) | active region, selected node, camera target, highlight set, panel visibility, view mode | Presentation only; never ranking or permission decisions |
| TanStack Query cache | API responses keyed by endpoint + filters + artifact version | Server truth with staleness policy; cancellable |
| Theme context | resolved tokens, reduced-motion flag, breakpoint | Tokens are the only visual values |
| Auth context | session state from the auth SDK | No token storage in app state; no service-role access |

**Query key shape:** `['search', query, filters]`, `['passage', id]`, `['neighborhood', nodeId, version]`, `['universe-manifest']`, `['region', regionId, version]`.

### 4.3 Rendering strategy

- **Instancing:** one instanced mesh per node type; never one React component per node.
- **Edges:** batched geometry, simplified at far zoom, typed by visual treatment that does not rely on color alone.
- **LOD / culling:** load active region plus neighborhood only; compact overview asset for the universe level; progressively reveal detail on zoom/focus.
- **Stable IDs:** node IDs persist across layout versions; region boundaries are versioned with the artifact.
- **Render discipline:** avoid idle continuous rendering; invalidate on demand; keep heavy work off the main thread; propagate `AbortSignal` to all fetches.
- **Fallback:** WebGL2 baseline; 2D/list view uses the same API data and remains fully usable.

### 4.4 Interaction state machine

| State | Entry | Exit |
|---|---|---|
| `universe` | Initial load or reset | Search or node selection |
| `cluster` | Search focuses a region | Reset, new search, or passage selection |
| `passage` | Passage selected | Close returns to exact previous camera/graph state |

Panel visibility is independent of camera state so closing detail never loses position. Deep links encode region/node where practical.

### 4.5 Client error and cancellation behavior

- Aborted requests are not logged as errors.
- Stale responses are discarded using request IDs and sequence checks.
- Empty results render an honest empty state — never a forced top hit.
- Validation failures map to field-level messages; server errors to a safe generic message plus request ID.
- Retry/backoff follows the agreed tier policy; no retry multiplication.

## 5. Backend detailed design

### 5.1 Worker module layout

`index.ts → router → middleware chain → route handler → service → infrastructure`. Handlers stay thin; all business rules live in services.

### 5.2 Middleware chain (order matters)

`requestId → logging(context) → cors → auth(optional/JWKS) → validation → rate limit → handler → safe error mapping`.

### 5.3 Route table (proposed)

| Method | Path | Purpose | Auth | Notes |
|---|---|---|---|---|
| `POST` | `/v1/search` | Hybrid search | Anonymous, rate-limited | One query embedding; bounded results |
| `GET` | `/v1/passages/:id` | Permitted passage detail | Anonymous for published | Hydrate after rights filter |
| `GET` | `/v1/nodes/:id/neighborhood` | Bounded typed neighborhood | Anonymous | Cap depth and count |
| `GET` | `/v1/works/:id` | Work metadata | Anonymous | No raw content beyond rights |
| `GET` | `/v1/collections` | Collection list | Anonymous | Filters whitelist |
| `GET` | `/v1/universe/manifest` | Current versioned layout manifest | Anonymous | Version, counts, checksum |
| `GET` | `/v1/universe/region/:id` | Versioned region payload | Anonymous | Bounded, cacheable |
| `POST` | `/v1/saved-passages` | Save for user | Signed-in | `auth.uid() = user_id` |
| `DELETE` | `/v1/saved-passages/:id` | Remove save | Signed-in | Ownership enforced |
| `GET` | `/v1/health` | Health check | None | Required for deploy |

Admin/ingestion routes are separate, non-public and audited.

### 5.4 Search orchestration

1. Validate request; apply rate limit and request ID.
2. Generate **one** query embedding via the pinned provider interface.
3. Run one hybrid query: pgvector similarity + PostgreSQL full-text/keyword + whitelisted metadata filters.
4. Apply publication and rights filters **before** exposing results.
5. Return bounded IDs, node types, region IDs and ranking signals — no raw vectors.
6. Optionally cache by normalized query + filters + version; single-flight in-flight dedup; TTL `Open`.

### 5.5 Validation, errors, caching, limits

- Zod validation at the edge; reject empty/overlong queries; clamp `limit`; whitelist filters.
- Error envelope as in §3; `403` reserved for authenticated-but-forbidden; never leak stack traces or provider identity.
- Cache keys are versioned; `CACHE_ENABLED=0` disables; region and layout assets are versioned too.
- Rate limits: anonymous tightest, signed-in moderate, admin strict and metered. Exact numbers `Open`.
- CORS restricted to known origins; secrets only in Worker environment.
- All outbound `fetch` receives `AbortSignal`; no detached work from a handler; writes define commit semantics under cancellation.

## 6. Database detailed design

### 6.1 Core tables (sketch)

| Table | Key fields | Notes |
|---|---|---|
| `collections` | id, slug, title, description, publication_status | Neutral metadata |
| `works` | id, collection_id, title, author, era, canonical_ref | Author may be unknown |
| `editions` | id, work_id, year, publisher, status | Edition copyright tracked |
| `translations` | id, edition_id, language, translator, version, rights_id | Never overwrite; version |
| `passages` | id, translation_id, canonical_ref, text_ref, segment_rule, version | Text access gated by rights |
| `concepts` | id, label, description, version | Controlled vocabulary |
| `passage_concepts` | passage_id, concept_id, evidence, reviewer | Typed association |
| `passage_relationships` | id, from_id, to_id, type, evidence, provenance | Closed type vocabulary (D-026) |
| `content_rights` | id, work_id, edition_id, translation_id, status, permission flags, jurisdiction, verified_at | Publication gate |
| `embeddings` | id, entity_id, model, provider, version, dimensions, content_hash, created_at | No mixed models per index |
| `ingestion_batches` | id, manifest, checksum, pipeline_version, review_status, created_at | Reproducibility |
| `saved_passages` | user_id, passage_id, created_at | RLS `auth.uid() = user_id` |
| `audit_log` | actor, action, target, before/after, request_id, created_at | Privileged actions only |

### 6.2 Indexing and query discipline

- Vector index chosen by measurement; HNSW only after evidence.
- Full-text index on permitted text fields; metadata indexes on filter columns.
- Avoid N+1: batch lookups and bounded RPC calls.
- Rights and publication predicates are part of every content query, not a post-filter.

### 6.3 RLS sketch

- Enable RLS on every exposed table; default deny.
- Anonymous select limited to rows with `publication_status = 'published'` and approved rights.
- User tables: policies keyed on `auth.uid() = user_id`.
- Editor/admin policies grant review rights only; privileged writes go through server-side service role.
- `verify-rls.sql` style checks run in CI; an RLS gap is an incident.

## 7. Offline pipelines

### 7.1 Ingestion stages (reproducible, idempotent)

`rights check → normalize → segment → validate → embed → concept map → relationship review → layout → stage → publish`.

Each stage emits evidence: input checksum, output checksum, pipeline version, operator/reviewer, timestamp. A failure blocks the next stage. Rollback restores the previous published version; nothing is silently overwritten.

### 7.2 Import manifest fields

`work/edition/translation IDs, source URL, retrieval date, rights record, attribution, checksum, segmentation rule, language, pipeline version, review status`.

### 7.3 Embedding contract

- Model, provider, version, dimensions and content hash recorded with every vector.
- Batch generation offline; at runtime only the query embedding is produced.
- Model change → controlled re-embedding; incompatible vectors never share an index.

### 7.4 Layout artifact manifest

```json
{
  "version": "string",
  "nodeCount": 0,
  "edgeCount": 0,
  "clusters": [],
  "files": [{ "name": "nodes-<version>.bin", "checksum": "sha256:..." }],
  "embeddingVersion": "string",
  "createdAt": "ISO-8601"
}
```

Retrieval and layout remain separate: the manifest supplies coordinates and stable IDs, not ranking.

## 8. Testing strategy

| Layer | Scope | Tooling (proposed) |
|---|---|---|
| Unit | Domain rules, validation, normalizers, cache keys | Vitest |
| Integration | Worker routes with fake provider and test DB | Vitest |
| Contract | Zod schemas shared client/Worker | Vitest |
| Component | States, panel, fallback, focus behavior | Testing Library |
| E2E | Search → camera → detail → reset walkthrough | Playwright |
| Accessibility | Keyboard, focus, contrast, reduced motion, screen reader labels | Automated + manual checklist |
| Performance | Search p95, first meaningful UI, frame budget, device runs | Benchmark harness |
| Evaluation | Precision@k, recall@k, ranking, no-result rate | Human-reviewed dataset |

No phase passes on "code generated" — evidence is a passing test, benchmark, screenshot or signed decision.

## 9. Observability and operations

- Every response carries a request ID; logs are sanitized and correlate client, Worker and DB.
- Health check endpoint required; signals: error rate, p95 latency, rate-limit hits, cache hit rate, artifact version in use.
- Backups include relational data, embeddings, layout version metadata and rights records; restore and rollback are drilled, not assumed.
- No keep-warm or scheduled warm-up traffic without a measured decision.

## 10. Implementation order (once signoff is complete)

1. Phase 0 repo skeleton, CI, contracts package, fake providers, health endpoint.
2. Phase 1 3D PoC with 10k synthetic nodes and accessibility fallback.
3. Phase 2 schema, RLS verification, auth and validation skeleton.
4. Phase 3 rights-cleared corpus via offline ingestion.
5. Phase 4 embeddings + hybrid search + evaluation harness.
6. Phase 5 layout pipeline + versioned R2 artifacts.
7. Phase 6 connect the MVP vertical slice and measure it.
8. Phase 7 hardening, then phase 8 web launch. Mobile is phase 9 only.
