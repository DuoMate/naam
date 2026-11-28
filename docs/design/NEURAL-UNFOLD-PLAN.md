# Neural Unfold — the bloom model, adapted for scrollsearch

> **Status:** DRAFT — pending signoff.
> **App name:** `scrollsearch`
> **User decisions (2026-11-28):** render in **3D WebGL2** at a world-class UI/UX quality bar; ship **both themes with a user toggle**.
> **Reference (user-selected):** https://bloom.rickycodes.dev/ — source: https://github.com/ricky-antonio/bloom
> **Supersedes:** the simpler zoom-based traversal in `UNIVERSE-UX-PLAN.md`.
> **Companions:** `HLD.md`, `LLD.md`, `UI-DESIGN.md`, `../retrieval/RETRIEVAL-PLAN.md`.

## 1. What bloom actually shows and how it navigates

Inspected from the live site and its README on 2026-11-28.

### 1.1 The view

- A **single full-viewport page** — no dashboard, no sidebar, no route changes.
- Warm cream, **light mode only**, Inter typeface.
- Toolbar: the `bloom` mark and a **`+ New concept`** button.
- Tagline: **"Every idea has roots."**
- Empty state: a search field with **"Type any concept above to begin"** and three suggestion chips — `consciousness`, `time`, `love`.
- Beneath it, three category explainer cards: **awareness** ("How you perceive and relate to the world…"), **identity** ("Who you are and how you define yourself…"), **experiential** ("What you feel and live through…"), each with a color swatch; a **legend** lists the three categories.
- Once a concept is entered, the graph fills the viewport: a **core node pinned at the origin**, **six ring-1 nodes**, **twelve ring-2 nodes** (two per ring-1), all settling into **orbital rings** under D3 force physics.
- A **detail panel** opens on selection, revealing a character-by-character definition and **four related concept chips**.
- **Zoom controls** sit over the graph; nodes are keyboard-focusable and `Escape` closes panels.

### 1.2 Navigation

| Action | Bloom behavior |
|---|---|
| Type a concept + submit | `POST /api/expand` streams 18 nodes (6 ring1 + 12 ring2) via SSE; a `LoadingBloom` animation plays until ring1 appears; D3 restarts with `alpha(0.8)` and the graph reshuffles |
| Click any node | Opens the detail panel; `POST /api/define` returns a 2–3 sentence definition + exactly 4 tags, revealed character by character |
| Click **"Expand this concept"** | Re-centring cascade: clicked node → **core**, pinned at (0,0); old core → ring2, position released; old ring1 still connected → ring2; unconnected → ring3 (pruning candidates); `pruneGraph` enforces a **40-node cap**; new ring1 + ring2 streamed in |
| Ring 3 | **Never generated directly** — it emerges only from re-centring and promotion; near-invisible |
| Zoom / pan / drag | D3 zoom, pan and node drag |
| Keyboard | Nodes are `role="button"` with `tabIndex`; `Escape` closes panels |

### 1.3 The two-field model

Every node carries **two orthogonal fields**:

- `semanticDistance` — `direct / adjacent / tangential / distant` → drives ring assignment and pruning priority.
- `category` — `awareness / identity / experiential` → drives color coding independently.

A node can be semantically close but experiential in nature; the two fields do not interfere.

### 1.4 The performance idea

**D3 owns positions, React owns structure.** D3 mutates `x/y` directly on each tick and updates SVG attributes via `setAttribute`; React re-renders only when the node array structurally changes (add/remove). D3 (~500 kB) is dynamically imported on mount, so it never blocks page load. Graph mutations are pure functions in `lib/graph.ts`, driven by `useReducer`.

## 2. What scrollsearch keeps from bloom

| Bloom element | scrollsearch equivalent |
|---|---|
| Concept entered in search | Word / phrase / sentence entered in search |
| Core node at origin | **Seed node** — the top matching passage or concept, pinned at origin |
| 6 ring1 direct associations | **6 directly related passages/concepts/works** from retrieval |
| 12 ring2 (2 per ring1) | **12 second-degree results**, two per ring1 |
| Ring3 promoted nodes | Promoted nodes from re-centring, near-invisible, pruning candidates |
| `semanticDistance` | Retrieval/relationship distance: direct / adjacent / tangential / distant |
| `category` | **Node type + relationship type**: passage / concept / work / collection; structural / editorial / model-derived |
| "Expand this concept" | **"Expand this passage / concept"** → re-centre + fetch bounded neighbourhood |
| Definition panel + 4 tags | **Passage detail** with text, provenance, rights and 4 related concept chips |
| LoadingBloom | **LoadingUnfold** animation until ring1 results appear |
| 40-node cap | Same bounded cap (value `Open`) |
| Zoom controls, drag, keyboard | Same |

## 3. Critical differences — what we must NOT copy

1. **No LLM on the retrieval path.** Bloom *generates* associations with Claude Sonnet. scrollsearch must **retrieve** ring1/ring2 from the rights-cleared corpus via hybrid search. A generated node would violate `SCOPE.md`. Optional generated interpretations are a separate, later, labelled, off-path capability (D-022).
2. **Rights before exposure.** Every ring1/ring2 passage must be published and rights-approved; filters are applied before results leave the Worker.
3. **Neutrality.** Bloom's categories are personal (awareness/identity/experiential). Ours must be **node/relationship types**, never traditions, and never a ranking signal.
4. **Color is not the only signal.** Bloom codes category by color; our nodes need shape/icon/label as well, and edge types need labels.
5. **Provenance in the panel.** Bloom shows a definition; our panel must show work, author if known, canonical reference, translator, edition, rights and source link.
6. **Rendering is 3D, not bloom's 2D SVG.** bloom is a 2D force-directed SVG graph with a warm cream light theme; scrollsearch uses a **WebGL2 3D universe** with the same ring model. **Both themes ship with a user toggle**: a warm cream light theme and a deep navy/indigo dark theme, as independent token sets.

## 4. Runtime flows

### 4.1 Search → bloom

1. User submits a query.
2. `POST /v1/search` returns a ranked seed plus 6 direct results and 12 second-degree results (bounded), with node types, region hints and neutral signals.
3. Seed is pinned at the origin; ring1/ring2 are created; `LoadingUnfold` plays until ring1 arrives.
4. D3 simulation restarts with high energy; nodes settle into orbital rings.

### 4.2 Expand / re-centre (the signature interaction)

1. User selects a node → **"Expand this passage/concept"**.
2. Clicked node becomes **core**, pinned at (0,0).
3. Old core → ring2, position released.
4. Old ring1 still connected to the new core → ring2; unconnected → ring3.
5. `pruneGraph` enforces the node cap, removing ring3 nodes without detail first; core and ring1 are never pruned.
6. `GET /v1/nodes/:id/neighborhood?depth=1` (or an SSE stream) returns 6 direct + 12 second-degree results from the corpus; new nodes are added and the simulation restarts.
7. **Ring3 is never fetched** — it only emerges from promotion.
8. The path back to the original search seed stays highlighted (our addition for orientation).

### 4.3 Read

Click a passage node → the detail panel opens with passage text, provenance, rights and **4 related concept chips** (from the corpus vocabulary). Clicking a chip re-centres on that concept. `AbortController` cancels in-flight requests on close.

## 5. API support

| Endpoint | Requirement |
|---|---|
| `POST /v1/search` | Returns seed + 6 direct + 12 second-degree results, node types, region hints, neutral signals |
| `GET /v1/nodes/:id/neighborhood` | `depth=1`; returns bounded direct + second-degree results with relationship types |
| `GET /v1/passages/:id` | Rights-filtered passage detail + 4 related concept chips |
| `GET /v1/nodes/:id/path` (proposed) | Path back to the active seed for highlight |

No raw vectors; all payloads bounded and schema-validated.

## 6. Accessibility

- Every node is keyboard-focusable with `role="button"`, `tabIndex` and an aria label; `Escape` closes the panel.
- **Nested list/breadcrumb parity** for every ring so the graph is never the only path to a passage.
- Reduced motion: no LoadingUnfold animation, no ripple, immediate settle.
- Node types distinguished by shape/icon/label, not color alone.

## 7. 3D rendering and the world-class quality bar

The bloom interaction is kept; the **rendering medium changes to 3D**:

- WebGL2 baseline via Three.js + React Three Fiber + Drei. Orbital rings become **3D shells** around the seed; ring3 recedes into near-invisible depth haze.
- **One instanced mesh per node type** — never one component per node. Edges batched and simplified; LOD and culling; render on demand; load only the active neighbourhood.
- Carry bloom's core performance idea into 3D: the **renderer owns positions** (instance matrices mutated directly on tick/animation), **React owns structure** (re-renders only when nodes are added or removed). Heavy 3D libraries are dynamically imported so they do not block the first meaningful UI.
- Motion choreography: a bloom-style energy "reshuffle" on expand, plus deliberate camera framing, arrival glow on new nodes, a frontier ring on the parent, and a highlighted path back to the original seed.
- **World-class quality bar** means polished 3D lighting and depth, refined typography over the scene, purposeful micro-interactions, responsive layouts, complete loading/empty/error states, 60fps on target hardware, keyboard and screen-reader parity, and measured evidence for every claim. "It works" is not the bar.

### Themes

Both themes are first-class and independently designed, not color inversions:

| Theme | Character |
|---|---|
| Light | Warm cream background, sky / peach / mint accents, dark legible text |
| Dark | Deep navy/indigo environment, restrained lighting, soft glow on focus |

The user can toggle at any time; the preference persists; all contrast targets are met in both themes.

## 8. Decisions still needed before signoff

1. ~~Rendering~~ **Resolved:** WebGL2 3D universe with bloom's ring model, at a world-class quality bar.
2. ~~Palette~~ **Resolved:** both themes with a user toggle.
3. Node cap value, ripple timing, ring spacing, and whether expansion is a single fetch or an SSE stream — **Open**.
4. Wording of "Expand this passage/concept" and "why here" labels — **Open**.
5. Exact token values for both themes — **Open** pending design review.

Until these are answered, this document describes the **interaction model** only; visual specifics remain `Open` in `../planning/DECISIONS.md`.
