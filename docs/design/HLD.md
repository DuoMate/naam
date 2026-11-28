# High-Level Design (HLD) — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff. No implementation is authorised by this document.
> **App name:** `scrollsearch`
> **Companion documents:** `../planning/SCOPE.md`, `../planning/DECISIONS.md`, `LLD.md`, `UI-DESIGN.md`.

## 1. Purpose

This HLD defines the shape of the system: its boundaries, major components, data flows, storage, security model, deployment and non-functional characteristics. It deliberately stays above module-level detail; that lives in `LLD.md`.

The design serves one product promise: **a user asks a question in natural English and navigates an immersive, source-traceable 3D knowledge universe** — with no generated interpretation presented as authoritative and no claim of agreement inferred from vector proximity.

## 2. Goals and quality attributes

| Goal | How the design serves it |
|---|---|
| Graph-first experience | The renderer is the home, search surface and navigation system, not a widget on a dashboard. |
| Source-first provenance | Every passage carries work/edition/translation/rights metadata; detail is hydrated only when permitted. |
| Neutrality | No tradition is ranked or default; visual treatment is uniform; generated text is optional and labelled. |
| Low runtime cost | Embeddings and layouts are offline and versioned; one request path does exactly one query embedding and one hybrid search. |
| Web first, mobile-ready | Domain logic and API contracts are independent of the web renderer, so a mobile client can reuse them later. |
| Measurable performance | Retrieval and layout are separate; all targets are benchmark-gated. |
| Safe by default | Default-deny RLS, server-only privileged operations, no secrets on clients, bounded payloads. |

**Non-goals:** a graph database, LLM-based retrieval, WebGPU at launch, native mobile in the first release, public user-generated edges, monetization infrastructure, and ingestion of unlicensed material.

## 3. System context

```mermaid
flowchart LR
    Reader[Reader / public web user] --> Web[scrollsearch web client]
    Editor[Editor / curator] --> Admin[Protected editorial surface]
    Ing[Ingestion service] --> DB[(Supabase PostgreSQL + pgvector)]
    Ing --> R2[(Cloudflare R2 artifacts)]
    Web --> API[Cloudflare Worker API]
    Admin --> API
    API --> DB
    API --> R2
    API --> Emb[Embedding provider - Worker-only]
    API --> Auth[Supabase Auth / JWKS]
```

### Actors

| Actor | Needs | Trust level |
|---|---|---|
| Anonymous reader | Public search, graph navigation, passage detail for published content | Untrusted; rate-limited |
| Signed-in user | Own saved passages and preferences | Authenticated, own-row access only |
| Editor | Review content and proposed concept/relationship mappings | Privileged, audited |
| Ingestion/admin service | Import, embed, version, publish or roll back corpus batches | Highest privilege; server-side only; audited |

### External systems

| System | Role | Boundary rule |
|---|---|---|
| Supabase PostgreSQL + pgvector | Authoritative system of record for content, relationships, rights, embeddings | Never accessed directly from the browser; RLS default-deny |
| Cloudflare R2 | Versioned layout artifacts, import manifests, licensed source artifacts | Served to clients only as versioned, checksummed artifacts |
| Cloudflare Workers | API runtime: validation, auth, rate limits, search orchestration, bounded graph assembly | Only gateway to the database, storage and providers |
| Embedding provider | Query embedding at runtime; offline batch embeddings in pipeline | Provider identity never exposed by the public API; pinned model |
| Supabase Auth | External auth authority; JWKS-verified tokens at the Worker | Never store or log tokens; server-side verification only |

## 4. Architecture overview

```mermaid
flowchart TB
    subgraph Client[Web client - presentation only]
        UI[React + TypeScript + Vite]
        Scene[3D universe - Three.js / R3F / Drei]
        GState[Graph interaction state - Zustand]
        SState[Server state - TanStack Query]
        AClient[Typed API client - Zod contracts]
        Fallback[Accessible 2D/list view]
        UI --> Scene
        UI --> GState
        UI --> SState
        SState --> AClient
        UI --> Fallback
    end

    AClient -->|HTTPS /v1/*| API

    subgraph Edge[Cloudflare Worker API]
        Middleware[Validation - Auth - CORS - Rate limit - Request ID - Logger]
        Search[H hybrid search orchestration]
        Graph[Bounded graph assembly]
        Hydration[Permitted detail hydration]
        Middleware --> Search
        Middleware --> Graph
        Middleware --> Hydration
    end

    API --> DB
    API --> R2
    API --> Emb

    subgraph Offline[Offline pipelines - no runtime path]
        Ingest[Rights - Normalize - Segment - Validate]
        Embed[Embedding batch - pinned model]
        Concept[Concept map and relationship review]
        Layout[Dimension reduction and layout]
        Stage[Stage - manifest - checksum]
        Ingest --> Embed --> Concept --> Layout --> Stage
    end

    Stage --> DB
    Stage --> R2
```

### Boundary rules

1. The **renderer is a presentation client**. It does not own ranking, permissions, content provenance or source truth.
2. The **Worker is the only gateway**. Clients never call the database, object storage, auth provider or embedding provider directly.
3. **Retrieval is separate from layout.** Retrieval chooses candidates on the server; concept and relationship records supply explainable connections; offline dimensionality reduction supplies coordinates. Spatial proximity is never meaning, agreement or ranking.
4. **Runtime path is fixed:** `1 request → 1 query embedding → 1 hybrid search → 1 response`. No LLM.
5. **Rights and publication filters are applied before results are exposed.** Return IDs and ranking signals first; hydrate permitted details separately.
6. **Embeddings are never sent raw to the browser.**

## 5. Major components

| Component | Owns | Does not own |
|---|---|---|
| Web UI | Surfaces, layout, tokens, states, accessibility, interaction | Ranking, provenance, permissions |
| 3D scene | Instanced nodes, edges, labels, camera, LOD/culling, picking | Data truth, search logic |
| Typed API client | Request/response contracts, cancellation, error mapping | Business rules |
| Worker API | Validation, auth, rate limits, caching, orchestration, bounded graph assembly, safe errors | Rendering, offline computation |
| Relational store | Works, editions, translations, passages, concepts, relationships, rights, embeddings, audit | Layout coordinates at scale (stored in R2) |
| Object storage | Versioned layout artifacts, manifests, licensed source artifacts | Query-time ranking |
| Offline ingestion | Rights verification, normalization, segmentation, validation, embedding, concept mapping, layout, staging | Serving requests |

## 6. Runtime flows

### 6.1 Search and navigation

```mermaid
sequenceDiagram
    participant U as Reader
    participant W as Web client
    participant A as Worker API
    participant D as Supabase + pgvector
    participant R as R2
    U->>W: Enter natural-language question
    W->>A: POST /v1/search (query, filters, limit)
    A->>A: Validate, rate-limit, request ID
    A->>A: Generate one query embedding
    A->>D: Hybrid search (vector + lexical + metadata filters)
    D-->>A: Ranked candidate IDs + signals
    A-->>W: Bounded result set (IDs, node types, signals)
    W->>A: GET /v1/universe/region/:id (if needed)
    A->>R: Versioned layout artifact
    A-->>W: Bounded neighborhood + coordinates
    W->>W: Animate camera, highlight, progressive reveal
    U->>W: Select passage
    W->>A: GET /v1/passages/:id
    A->>D: Hydrate permitted detail only
    A-->>W: Passage detail + provenance + rights
    W->>W: Open detail panel, preserve graph state
```

### 6.2 Offline content and layout pipeline

`rights verification → normalization → segmentation → validation → embedding → concept mapping → relationship review → dimensionality reduction → layout → staging → publish`. Each stage records evidence and a checksum. A stage failure blocks publication; nothing is published with missing or expired rights.

## 7. Data architecture

### 7.1 System of record

PostgreSQL is authoritative. The model is relational with typed, provenance-bearing relationship records. A graph database is introduced only if a measured need arises.

Core entities: `collections`, `works`, `editions`, `translations`, `passages`, `concepts`, `passage_concepts`, `passage_relationships`, `content_rights`, `embeddings`, `ingestion_batches`, plus later `saved_passages` and audit records.

### 7.2 Versioning rules

- Every embedding records model, provider, version, dimensions, content hash and timestamp.
- Incompatible embeddings are never mixed in one index; a model change is a controlled re-embedding cycle.
- Layout artifacts are versioned with a manifest, node/edge counts and checksums; node IDs are stable across versions.
- A published translation is never silently overwritten — it is versioned.

### 7.3 Storage zones

| Zone | Content | Access |
|---|---|---|
| Authoritative relational schema | Published, rights-cleared content and relationships | Worker via PostgREST/RPC; RLS default-deny |
| Non-exposed internal schema | Ingestion, rights and privileged metadata | Server-side only |
| R2 versioned artifacts | Layouts, manifests, licensed source artifacts | Worker-mediated; public artifacts pinned by version |
| Client | Tokens held by auth SDK only; no service-role credentials, no raw vectors | Never trusted with privileged data |

## 8. API boundary (overview)

Versioned `/v1/*` outline:

- `POST /v1/search`
- `GET /v1/passages/:id`
- `GET /v1/nodes/:id/neighborhood`
- `GET /v1/works/:id`
- `GET /v1/collections`
- `GET /v1/universe/manifest`
- `GET /v1/universe/region/:id`
- `POST /v1/saved-passages`, `DELETE /v1/saved-passages/:id`

Admin ingestion APIs are separate, strongly protected and not part of the public contract. Exact envelopes, limits and error codes are in `LLD.md` and remain `Open` in `DECISIONS.md` until signed off.

## 9. Security architecture

### 9.1 Access classes

| Class | Capabilities |
|---|---|
| Anonymous | Rate-limited public search; published approved content only |
| Authenticated user | Own saves and preferences; no privileged reads |
| Editor | Review content and proposed mappings; audited |
| Ingestion/admin service | Privileged server-side operations with full audit trail |

### 9.2 Mandatory controls

- RLS on every exposed table, **default deny**; `auth.uid() = user_id` on user-owned rows.
- Privileged tables kept in non-exposed schemas where practical.
- No service-role credentials in clients; secrets only in Worker environment.
- Input validation: non-empty query, maximum query length, clamped `limit`, whitelisted filter values.
- Parameterized SQL/RPC only; restricted CORS; separate dev/staging/production projects.
- Privileged actions audited; logs sanitized; backup/restore/rollback documented and drilled.

## 10. Deployment and environments

| Environment | Purpose | Rules |
|---|---|---|
| Development | Local iteration with fake providers | No production data or credentials |
| Staging | Integration, evaluation and signoff evidence | Mirrors production shape; small rights-cleared dataset |
| Production | Public website and API | Explicit, versioned migrations; gated deploy; rollback plan |

Web is a static build; the API is a Worker. A health check endpoint is required. No keep-warm, polling or scheduled warm-up traffic without a measured decision. Database changes are applied explicitly via versioned SQL, never automatically.

## 11. Non-functional requirements

| Area | Requirement | Verification |
|---|---|---|
| Performance | Search p95 < 1.5 s pilot (target to validate); first meaningful UI < 2.5 s; stable device navigation | Benchmarks, traces, device runs |
| Rendering | WebGL2 baseline; GPU instancing; no one-component-per-node; batch/simplify edges; LOD and culling; load active region + neighborhood only | Scene benchmark, frame trace |
| Accessibility | Keyboard navigation, visible focus, reduced-motion, WCAG 2.2 AA contrast, touch targets, 2D/list fallback | Automated + manual audit |
| Cost | Free-tier first; no per-request heavy compute; no warm-up traffic | Cost model review, billing alerts |
| Security | Default-deny RLS, no secrets on client, audited privileged actions | RLS tests, secret scan, review |
| Reliability | Bounded payloads, cancellation propagation, safe errors, restore drill | Tests and drill log |
| Observability | Request IDs, health check, sanitized logs, defined signals | Worker dashboard, runbook |

## 12. Web-first → mobile extension

The web client is built first and validated against the targets in `SCOPE.md §7`. Domain rules (search contracts, rights filtering, provenance, relationship semantics, error envelopes) live shared or server-side, not inside the web renderer. The mobile extension (phase 9) reuses the same API and contracts; it requires its own ratified decision and device benchmarks before any build work.

## 13. Risks and open decisions

| Risk / question | Mitigation / owner action |
|---|---|
| 3D performance on mid-range devices | Phase 1 PoC with 10k synthetic instanced nodes; measure before content work |
| Embedding model choice affects cost and relevance | Human-reviewed benchmark; model pinned and versioned (D-024) |
| Rights uncertainty in candidate sources | Stop and ask; publication blocked until verified (D-017, D-030) |
| Layout algorithm may not give meaningful neighborhoods | Offline evaluation; algorithm is Open (D-025) |
| Visual identity not yet approved | UI signoff gate before any code (D-023) |
| Scope creep into mobile or AI features | Roadmap gates; Deferred/Open decisions (D-021, D-022) |

All items marked `Open` in `../planning/DECISIONS.md` must be resolved or explicitly deferred before the build begins.
