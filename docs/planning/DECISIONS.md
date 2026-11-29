# Decision register — scrollsearch

> **Status:** DRAFT planning register. **No decision is ratified yet.**
> **Rule:** A source-repository ADR being `Accepted` there does **not** make it accepted here. Every item below is either a `Planning baseline (Proposed)` or `Open` until explicitly approved and recorded with date and owner.

## 1. Status meanings

| Status | Meaning |
|---|---|
| `Planning baseline (Proposed)` | The design docs assume this choice so they can be concrete; it still needs signoff before implementation. |
| `Open` | Undecided. Do not fill it with a value from the reference repository. |
| `Approved` | Signed off with date, owner and evidence. None exist yet. |
| `Deferred` | Deliberately out of scope for the current phase; revisit only with a new decision. |

## 2. Register

| ID | Topic | Planning baseline | Status | Notes |
|---|---|---|---|---|
| D-001 | App name | `scrollsearch` | Approved by user | Confirmed as the app name. Brand/domain/trademark clearance still open. |
| D-002 | Product framing | Secular, English-first, neutral across traditions | Planning baseline (Proposed) | Core principle; cannot be overridden by a later convenience. |
| D-003 | Web foundation | React + TypeScript + Vite | Planning baseline (Proposed) | Confirms web-first delivery; no runtime server rendering assumed. |
| D-004 | 3D scene engine | Three.js + React Three Fiber + Drei | Planning baseline (Proposed) | WebGL2 baseline. No WebGPU/alpha renderer at launch. |
| D-005 | Graph state | Zustand | Planning baseline (Proposed) | Client presentation state only; never ranking or provenance. |
| D-006 | Server state | TanStack Query | Planning baseline (Proposed) | Typed API client; query keys and cancellation discipline in LLD. |
| D-007 | Styling | Tailwind CSS + design tokens | Planning baseline (Proposed) | Tokens are the only source of visual values. See `UI-DESIGN.md`. |
| D-008 | Validation | Zod | Planning baseline (Proposed) | Shared schemas on client and Worker where practical. |
| D-009 | API runtime | Cloudflare Workers (TypeScript) | Planning baseline (Proposed) | Versioned `/v1/*` contract; provider-neutral interfaces. |
| D-010 | Database | Supabase PostgreSQL + pgvector | Planning baseline (Proposed) | Relational system of record; cosine distance; no graph DB without measured need. |
| D-011 | Object storage | Cloudflare R2 | Planning baseline (Proposed) | Versioned layout artifacts and import manifests. |
| D-012 | Auth | Supabase Auth | Planning baseline (Proposed) | Anonymous rate-limited public search; sign-in for saves/admin. |
| D-013 | Testing | Vitest, Testing Library, Playwright | Planning baseline (Proposed) | Plus accessibility and performance checks per LLD. |
| D-014 | CI/CD | GitHub Actions | Planning baseline (Proposed) | CI on push/PR; deploy gated; no automatic pushes from agents. |
| D-015 | Retrieval | Hybrid: pgvector + full-text/keyword + metadata filters | Planning baseline (Proposed) | No LLM on retrieval path. Model chosen by human-reviewed benchmark. |
| D-016 | Ranking vs layout | Retrieval server-owned, layout offline | Planning baseline (Proposed) | Similarity is not agreement; renderer cannot re-rank. |
| D-017 | Rights | Rights-before-ingestion; publication blocked without verified rights | Planning baseline (Proposed) | Non-negotiable per `SCOPE.md`. |
| D-018 | Embeddings | Offline generation, pinned model/version/dimensions | Planning baseline (Proposed) | Only the query embedding is generated per request. |
| D-019 | Relationships | Typed, directed, provenance-bearing edges | Planning baseline (Proposed) | Closed vocabulary; exact types per LLD, still subject to signoff. |
| D-020 | RLS | Default-deny on every exposed table | Planning baseline (Proposed) | Service role server-only; RLS gaps treated as security incidents. |
| D-021 | Mobile | Deferred to phase 9, after web validation | Planning baseline (Proposed) | Expo/React Native evaluation only after a separate decision. |
| D-022 | Generated interpretations | Optional, off retrieval path, never canonical | Deferred | Maps to a later ADR; not in first release. |
| D-023 | Visual identity / tokens | Both themes with a user toggle | Superseded by D-051 | Space-dark only is now the approved direction. |
| D-024 | Embedding model & dimensions | — | Open | Must be chosen by benchmark, not intuition. |
| D-025 | Graph layout algorithm | — | Open | Offline dimensionality reduction; algorithm and parameters TBD. |
| D-026 | Edge type vocabulary | Candidate set in `LLD.md` | Open | Must be ratified before schema is frozen. |
| D-027 | API envelopes, limits and TTLs | Shapes proposed in `LLD.md` | Open | Exact numbers require measurement and approval. |
| D-028 | Launch performance thresholds | Targets in `SCOPE.md §7` | Open | Validate with benchmarks before treating as commitments. |
| D-029 | Domain, brand and trademark clearance | — | Open | `scrollsearch` is the app name; clearance still pending. |
| D-030 | Pilot corpus source(s) | — | Open | Must satisfy D-017 before ingestion. |
| D-031 | Source acquisition method | Per-source connectors with rights evaluation | Planning baseline (Proposed) | No generic crawler; respect terms, robots.txt and rate limits. |
| D-032 | Source list and licenses | — | Open | Each source needs an evaluation record before ingestion. |
| D-033 | Passage granularity and canonical references | Passage as atomic unit; structured references | Planning baseline (Proposed) | Per-source segmentation rules still `Open`. |
| D-034 | Parallel translation alignment | Separate passage records linked by canonical reference | Planning baseline (Proposed) | Alignment policy `Open`. |
| D-035 | Context-aware embedding | Off by default | Open | Benchmark before concatenating context into embedded text. |
| D-036 | Retrieval fusion method | Reciprocal rank fusion (candidate) | Open | Weights and pool size require evaluation. |
| D-037 | Cross-work diversity cap | Cap passages per work in final results | Planning baseline (Proposed) | Method and cap `Open`; tuned by benchmark. |
| D-038 | Reranking | Off by default | Open | Add only if measured relevance gain justifies latency/cost. |
| D-039 | Cache TTL and limits | Versioned keys, single-flight | Open | Exact values require measurement. |
| D-040 | Node glyph / edge visual vocabulary | — | Open | Blocks UI signoff; see `UI-DESIGN.md` and `UNIVERSE-UX-PLAN.md`. |
| D-041 | "Why this matched" wording | Neutral signal label | Open | Must never say confidence or agreement; needs copy signoff. |
| D-042 | Traversal model | Search → seed + literature halo → click-to-unfold sub-neural nodes (bloom-style rings + re-centring) | Approved by user (2026-11-28) | Detailed in `design/NEURAL-UNFOLD-PLAN.md`; supersedes simple zoom traversal. |
| D-043 | Neighbourhood expansion | Bounded, on-demand, one hop per click; offline-computed coordinates | Planning baseline (Proposed) | No global graph load; no live force simulation at scale. |
| D-044 | Ripple timing, ring spacing, depth caps | — | Open | Needs visual signoff and device benchmarking. |
| D-045 | Path-back highlight + ghost previews | Path to original seed highlighted; ghost markers for hidden neighbours | Planning baseline (Proposed) | Orientation and discoverability requirement. |
| D-046 | Rendering medium | WebGL2 3D universe using bloom's core/ring1/ring2/ring3 model | Approved by user (2026-11-28) | World-class UI/UX quality bar; renderer owns positions, React owns structure. |
| D-047 | Theme system | Both themes with a persistent user toggle | Approved by user (2026-11-28) | Independent token sets, not inversions; exact values pending design signoff. |
| D-048 | Visual identity direction | Original glassmorphic 3D universe; home page IS the universe; controls submerged | Superseded by D-049 | Retained for history; the astronaut/space brief replaces the abstract-core direction. |
| D-049 | Product identity | Cinematic interstellar knowledge explorer — visible astronaut, spacecraft, outer-space knowledge graph | Approved by user (2026-11-29) | From the user's design brief. See `UI-DESIGN.md §0`. |
| D-050 | Astronaut & spacecraft assets | Original procedural Three.js geometry — no external or licensed assets | Approved by user (2026-11-29) | Must remain clearly visible, never tiny or merely decorative. |
| D-051 | Theme direction | Space-dark only: deep black / midnight blue / cosmic navy | Approved by user (2026-11-29) | Supersedes the dual-theme toggle in D-023 / D-047. |
| D-052 | Main-screen controls | Hybrid: minimal glass top pill (brand + Explore/Saved + prominent search), submerged zoom/reset | Approved by user (default, 2026-11-29) | User did not answer the controls question; hybrid was the recommended option. |
| D-053 | Reading panel | Dark translucent, flat non-perspective text, full provenance, closes to exact camera state | Approved by user (2026-11-29) | Mobile bottom sheet; normal vertical scroll. |
| D-054 | Motion control | Reduced-motion mode and skip-transition control required | Approved by user (2026-11-29) | Cinematic transitions must be brief and skippable. |
| D-055 | Astronaut realism | **Rigged CC0 3D astronaut** (3DAssets.dev) with wave animation + group drift; no background photograph, no spacecraft in frame | Approved by user (2026-11-29) | User explicitly rejected background imagery and the spacecraft. Paid generation unavailable (credits). Asset is CC0 1.0, no attribution required; credit kept in the scene dock for clarity. |

## 3. Provenance rule

The handoff kit is a **reference only**. It supplies patterns and rationale, never approval. In particular:

- Do not copy a source ADR's `Accepted` status into this register.
- Do not create an approval entry for a decision that has not actually been made.
- Any value the roadmap and these documents do not settle stays `Open`.
- If a pattern conflicts with `SCOPE.md`, `SCOPE.md` wins and the conflict is recorded here.

## 4. How to ratify an item

1. Record the proposed choice in this register with a short rationale.
2. Update the affected design document(s).
3. Obtain the relevant signoff in `design/UI-SIGNOFF.md` (or a decision-specific review for non-UI items).
4. Change status to `Approved`, adding date, owner and evidence link.
5. Only then may implementation rely on it.

## 5. Change history

| Date | Change | Author |
|---|---|---|
| 2026-11-28 | Initial draft created; app name confirmed as `scrollsearch` | Planning session |
| 2026-11-28 | Added data acquisition, corpus, retrieval and universe UX plans; registered D-031..D-041 | Planning session |
