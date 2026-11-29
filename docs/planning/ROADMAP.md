# Roadmap — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff.
> **Rule:** Every phase has an exit gate with verifiable evidence. A phase cannot be called complete on "code written" alone.

## Design evolution (2026-11-29)

The user supplied a new product brief: **cinematic interstellar knowledge explorer**. It supersedes the abstract-core direction in `design/NEURAL-UNFOLD-PLAN.md` for visual identity and main-screen composition. The retrieval, rights, data and boundary rules are unchanged.

- The **home page is outer space**: deep black/midnight blue, stars, nebulae, cosmic dust.
- A clearly visible **astronaut** floats in the scene, with a distant **spacecraft** behind.
- Knowledge is an explorable graph of glowing, labelled, typed nodes.
- Search triggers a brief cinematic camera/ship journey to the relevant cluster; results come from retrieval, never decorative random nodes.
- A flat, readable **passage panel** closes back to the exact previous camera view.
- Interface stays minimal and legible; effects never fight usability.

See `DECISIONS.md` D-049…D-054 and `design/UI-DESIGN.md §0`.

## 0. Master sequence

| Stage | Name | Status |
|---|---|---|
| P | Planning & design documentation (this phase) | **In progress** |
| 0 | Discovery and setup | Not started |
| 1 | 3D proof of concept | Not started |
| 2 | Security and data foundation | Not started |
| 3 | Rights-cleared corpus and ingestion | Not started |
| 4 | Embeddings and retrieval | Not started |
| 5 | Graph data and offline layout | Not started |
| 6 | End-to-end graph search (MVP slice) | Not started |
| 7 | Beta hardening | Not started |
| 8 | Public website launch | Not started |
| 9 | Mobile extension | **Deferred** — web validation required |

**Hard gate before phase 0:** `design/UI-SIGNOFF.md` approved and `planning/DECISIONS.md` updated for every item that the build depends on. No application code before this gate.

## 1. Phase detail

### P — Planning & design (current)

- **Goal:** Agree scope, decisions, HLD, LLD, UI design and signoffs.
- **Deliverables:** all documents under `docs/`.
- **Exit gate:** UI/design signoff approved; open decisions either resolved or explicitly deferred with an owner.
- **Evidence:** signed `UI-SIGNOFF.md`; reviewed decision register.

### 0 — Discovery and setup

- **Goal:** Confirm environment, repositories, environments, CI skeleton and measurement harness.
- **Deliverables:** repo structure per `design/LLD.md`, dev/staging/production separation, CI checks, benchmark and evaluation harness skeletons.
- **Exit gate:** clean build, CI green on a trivial change, documented environments and secret handling.
- **Evidence:** passing CI run; environment inventory; `git status` review.

### 1 — 3D proof of concept

- **Goal:** Prove the universe can render and navigate at scale before committing content.
- **Deliverables:** instanced-node scene (target: 10k synthetic nodes), camera controls, LOD/culling, reduced-motion and 2D fallback, basic perf trace.
- **Additional deliverables (space brief):** visible procedural astronaut and distant spacecraft; cinematic camera/ship search journey; typed node shapes including Author and Theme; minimal HUD with prominent search.
- **Exit gate:** stable frame budget on target devices; astronaut and spacecraft clearly recognizable and never occluding nodes or text; node types distinguishable without color alone; reduced-motion/skip-transition path works; accessible fallback present.
- **Evidence:** benchmark trace, 1440/1024/768/390 screenshots, accessibility check.

### 2 — Security and data foundation

- **Goal:** Establish the authoritative store, default-deny access and identity boundary.
- **Deliverables:** relational schema skeleton, RLS policies and verification tests, auth integration, worker skeleton with validation/error envelope.
- **Exit gate:** RLS verification passes; no service-role credential reachable from a client; health endpoint works.
- **Evidence:** RLS test output; secret scan; API smoke test.

### 3 — Rights-cleared corpus and ingestion

- **Goal:** Bring in a small, fully rights-cleared corpus through a reproducible pipeline.
- **Deliverables:** offline ingestion stages, import manifests, rights records, publication gates, rollback procedure.
- **Exit gate:** no passage published without verified rights and provenance; pipeline idempotent and versioned.
- **Evidence:** manifest sample, rights verification log, rollback drill.

### 4 — Embeddings and retrieval

- **Goal:** Establish benchmarked hybrid search with no LLM on the request path.
- **Deliverables:** pinned offline embedding contract, query embedding path, vector + lexical + metadata filters, evaluation dataset and report.
- **Exit gate:** human-reviewed relevance benchmark meets the agreed threshold; latency target measured; no model/version mixing in one index.
- **Evidence:** evaluation report (precision@k, recall@k, ranking, latency), model metadata record.

### 5 — Graph data and offline layout

- **Goal:** Produce versioned graph coordinates and typed relationships separately from retrieval.
- **Deliverables:** typed relationship records, offline dimensionality reduction, R2 layout artifacts with manifest/checksums, stable node IDs.
- **Exit gate:** layout is reproducible from a versioned input; retrieval remains server-owned; renderer cannot re-rank.
- **Evidence:** artifact manifest with checksums; reproducibility run.

### 6 — End-to-end graph search (MVP slice)

- **Goal:** Join search, camera navigation, bounded neighborhood and passage detail into one complete vertical slice.
- **Deliverables:** `/v1/*` endpoints, typed API client, search→camera flow, detail panel/bottom sheet preserving graph state, list fallback.
- **Additional deliverables (space brief):** typed relationship legend (semantic, shared concept, theme, contrast, source) with "similarity is not agreement" wording; passage panel with source, canonical reference, author, original language, translation and context; panel close restores exact camera state.
- **Exit gate:** the full MVP slice described in `SCOPE.md §5` works and passes build, tests, evaluation and performance checks; search journey completes within the agreed brief duration and is skippable; no generated decorative results.
- **Evidence:** recorded walkthrough, test results, benchmark report, panel-close camera-state check.

### 7 — Beta hardening

- **Goal:** Make the web experience reliable, accessible and operable.
- **Deliverables:** error/empty/loading states, cancellation discipline, rate limits, caching, monitoring, backup/restore drill, security review.
- **Exit gate:** security and rights review passed; all defined states implemented; rollback demonstrated.
- **Evidence:** security checklist, monitoring screenshot, restore drill log.

### 8 — Public website launch

- **Goal:** Ship the web application.
- **Deliverables:** production deployment, documentation, runbooks, launch checklist.
- **Exit gate:** launch checklist signed off; rollback path proven.
- **Evidence:** deployment record, signed launch checklist.

### 9 — Mobile extension (deferred)

- **Goal:** Extend to a mobile client reusing the domain logic and API contracts.
- **Deliverables:** mobile client evaluation, device benchmarks, separate ratified decision before build.
- **Exit gate:** web validation complete and a dedicated decision approved.
- **Evidence:** web metrics report; mobile decision record.

## 2. Gate discipline

- A gate is passed only with **evidence**, never by assertion.
- If a gate fails, fix within the phase; do not carry unresolved work forward.
- Phase scope changes require an updated `DECISIONS.md` entry and re-signoff of affected design docs.
- Mobile work must not start during phases 0–8, even in parallel scaffolding.

## 3. Current next action

Finish and sign off the documents in `docs/`. No repository setup, dependency installation or source files are to be created until that signoff is recorded in `design/UI-SIGNOFF.md`.
