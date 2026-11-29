# UI / Design specification — scrollsearch

> **Status:** DRAFT — design proposal, **pending signoff**. No approved visual identity exists yet.
> **App name:** `scrollsearch`
> **Signoff record:** `UI-SIGNOFF.md` — currently **not signed**.
> **Companion:** `HLD.md`, `LLD.md`, `../planning/SCOPE.md`.

## 0. Core visual direction — interstellar knowledge explorer (approved 2026-11-29)

> **One idea:** *You are an explorer in endless outer space, discovering the wisdom of humanity.* Cinematic outer space. Visible astronaut. Clean interface. Real knowledge graph. Effortless exploration.

### Space environment

- Deep black / midnight-blue / cosmic navy background with stars, distant galaxies, nebulae and cosmic dust; natural atmospheric depth.
- A **clearly visible astronaut** floats in the main experience — recognizable, with soft rim lighting, never tiny or merely decorative.
- A **futuristic spacecraft** sits in the distant background, with subtle movement and an engine glow.
- Glowing knowledge nodes and delicate typed connections float through the environment.

### Interface clarity — highest priority

The interface must never look like a spaceship control panel. No crowded HUD, overlapping information, tiny text, low contrast, excessive neon or decorative futurism. Use minimal glass elements, clear hierarchy, readable typography, consistent spacing, restrained glow, and strong content/background contrast. **Immersion comes from the scene; the interface stays effortless.**

### Main screen

- **Top:** minimal brand mark, one prominent search field, simple Explore / Saved links, and a motion control.
- **Centre:** astronaut visibly floating; spacecraft distant; labelled knowledge nodes and subtle connections around the exploration area.
- **Bottom / side:** minimal zoom, reset-to-universe, optional exploration guidance. Keep the astronaut and nodes unobstructed.

### Search journey

1. User submits a real natural-language question.
2. Astronaut and spacecraft appear to travel; camera moves smoothly to the relevant cluster.
3. Relevant nodes illuminate progressively; related concepts and passages become visible.
4. Animation is cinematic but brief — never a long wait before results.
5. Results come from the retrieval system — never randomly generated decorative nodes.

### Graph interaction

Node types: **Concept, Passage, Work, Author, Theme** — distinguished by shape, label and treatment, never color alone. Edge types: **semantic similarity, shared concept, thematic relationship, contrast, source relationship** — each typed and provenance-bearing. Semantic proximity is a retrieval signal, **never** evidence of agreement.

Selecting a node highlights it, emphasizes its neighbours, and opens a clean panel with passage, source, canonical reference, author, original language, translation and context where available.

### Reading panel

- Dark, slightly translucent background; flat, properly aligned, non-perspective text; comfortable line spacing.
- Normal vertical scrolling; clear close button.
- Closing returns to the **exact** graph position and camera view.
- Mobile: bottom sheet with preserved readability.

### Palette and motion

Deep black, midnight blue, cosmic navy, soft white, muted cyan, restrained violet, subtle warm highlights. Gentle astronaut float, subtle spacecraft drift, occasional distant particles, smooth camera transitions. No continuous distracting motion, camera shake or particle overload. Reduced-motion and skip-transition controls are mandatory.

### Responsive and fallback

Desktop / laptop / tablet / mobile: keep the astronaut visible, search immediately accessible, simplify the graph where needed, touch-friendly node selection, bottom-sheet detail. Provide a lightweight 2D graph/list fallback for devices that cannot render 3D comfortably.

Reference implementation: `wireframes/index.html` + `wireframes/js/universe3d.js`.

## 1. Design principles

1. **The universe is the interface.** The 3D scene is the home, the search surface and the navigation system. It is not decoration behind a conventional dashboard.
2. **Clarity over spectacle.** Atmosphere supports orientation; it never obscures text, provenance or controls.
3. **Progressive disclosure.** Universe → cluster → passage detail, revealing more structure and more text only as the user focuses.
4. **Source always visible.** The passage panel always shows work, edition, translation, canonical reference and rights — the user never has to ask "where is this from?".
5. **Neutral by design.** No tradition is visually privileged; node types are distinguished by shape, icon and label, **never by color alone**.
6. **One experience, every viewport.** The same data and tasks are available on desktop, tablet and mobile, with a full accessible 2D/list alternative.
7. **Performance is part of design.** A beautiful scene that drops frames or blocks input is not an approved design.
8. **Honest states.** Empty means empty; errors say what happened and offer a next step; similarity is never labelled as confidence or agreement.

## 2. Visual language and design tokens

> **Decision (user, 2026-11-28):** both themes ship with a **user toggle**. Exact values are still proposals for design review and tracked as `Open` in `../planning/DECISIONS.md` (D-023).

### 2.1 Color roles (semantic, not literal values)

| Role | Intent |
|---|---|
| `bg.universe` | Deep navy/indigo environment; low luminance, restrained |
| `bg.surface` | Panel/sheet surface, one step above the environment |
| `text.primary` | High-contrast passage text |
| `text.secondary` | Metadata, captions, provenance |
| `accent.focus` | Selection and search focus only; never tradition-specific |
| `accent.link` | Interactive affordances |
| `status.warning` / `status.error` | Rights/review and failure states |

Two independently designed themes ship with a **user toggle**:

- **Light:** warm cream background, sky / peach / mint accents, dark legible text.
- **Dark:** deep navy/indigo environment, restrained lighting, soft glow on focus.

Contrast: target WCAG 2.2 AA for text (4.5:1 normal, 3:1 large) and 3:1 for UI components **in both themes**. They are independent token sets, not inversions; the preference persists across sessions.

### 2.2 Typography

- **Display / node labels:** restrained geometric or humanist sans; strong numeral handling for canonical references.
- **Passage text:** readable serif or text face at comfortable measure (≈60–75 characters), generous line height.
- **Metadata:** small sans, tabular numbers where references are shown.
- **Scale:** a modular scale (`xs…2xl`) with a dedicated `passage` reading size; no ad-hoc font sizes in components.
- **Localized text:** Unicode-safe line breaking and sufficient fallback fonts; English-first does not meanLatin-only.

### 2.3 Space, shape, elevation

- Spacing scale on a 4px base; panel padding larger than control padding.
- Radii: subtle on panels, softer on sheets, near-square on data-dense rows.
- Elevation: panels use shadow/border plus slight translucency; the canvas itself has no card treatment.
- No hardcoded values in components — all visual values come from tokens.

### 2.4 Motion

- Motion communicates state change: camera focus, highlight, panel entry, progressive reveal.
- Durations short (roughly 150–300 ms for UI, longer only for camera travel), ease-out bias, no bounce.
- `prefers-reduced-motion` replaces camera flights with immediate cuts and removes nonessential animation.
- No idle continuous animation; render on demand.

### 2.5 Breakpoints (proposed)

| Name | Range | Layout |
|---|---|---|
| `sm` | < 600 px | Mobile: full-screen canvas, bottom sheet, compact controls |
| `md` | 600–1024 px | Tablet: canvas + collapsible side panel |
| `lg` | > 1024 px | Desktop: canvas + persistent side panel, wider result rail |

## 3. Surface inventory and screen specifications

### 3.1 Universe (home)

- Full-screen canvas; no surrounding app chrome or dashboard header.
- Sparse labels at overview level; clusters legible as regions, not individual text.
- Persistent controls: search input within the scene, subtle source/collection filters, reset-to-universe, view toggle (universe/list).
- A one-line orientation hint on first visit, dismissible and never repeated.
- Detail panel closed by default.

### 3.2 Search state

- Query entered in the scene input; submitting shows an in-progress indication without blanking the universe.
- On result: camera animates to the relevant region, matching nodes highlight, others recede (not disappear).
- A compact result rail may list matching passages; selecting one opens detail and keeps the camera state.
- No-result: honest empty state explaining the corpus scope, with suggestions to broaden filters. Never a forced top hit.

### 3.3 Cluster state

- Search focuses a bounded neighborhood; labels and edges reveal progressively as the user zooms.
- Selecting a concept focuses/expands its bounded neighborhood; selecting a work focuses its indexed passages.
- Selecting an edge opens a short explanation of its **type and evidence**.

### 3.4 Passage detail

Desktop: side panel over the canvas. Mobile: bottom sheet with drag handle and safe-area padding. Both preserve camera/graph state exactly when closed.

Required content, in order:

1. Passage text (readable measure, no misleading truncation).
2. Work, author if known, canonical reference.
3. Translator, edition, publication/rights status.
4. Context and related passages (bounded).
5. Source link and rights/attribution line.
6. Typed relationship explanation when reached via an edge.

If rights do not permit display, the detail is withheld with a clear reason — never substituted with generated text.

### 3.5 Filters

Source/collection/work/era filters as compact, non-modal controls; multiple selection allowed; active filters visible as removable chips; whitelisted values only; applying filters re-runs search without resetting the camera unless the user resets.

### 3.6 Accessible 2D / list fallback

- Full task parity: search, filter, browse, open detail, save.
- Results as structured cards/rows with title, reference, work and rights snippet.
- The 3D view is never the only path to content.

### 3.7 Saved passages (signed-in)

A simple saved list with remove action; sign-in required; own rows only. No public sharing in the first release.

### 3.8 Auth surface

Minimal sign-in entry point only where needed (saves, future privileged surfaces). No branding of any external tradition; neutral copy; clear explanation of why sign-in is requested.

### 3.9 Loading / empty / error / offline

| State | Treatment |
|---|---|
| Loading | Skeleton geometry matching final layout; no layout shift |
| Empty | Explanation of scope + concrete next actions |
| Error | Safe message, request ID, retry action; no stack traces |
| Offline | Cached universe/list where available; clear offline notice |
| Partial | Explain which data is fresh, which is cached by version |

## 4. Responsive behavior

- **Mobile:** canvas fills viewport minus safe areas; controls in a bottom cluster; detail as bottom sheet; touch targets ≥ 44px; no hover-dependent affordances.
- **Tablet:** canvas with collapsible side panel; filters in a compact bar.
- **Desktop:** persistent side panel; wider result rail; keyboard-first shortcuts.
- Rotating/resizing preserves graph state; panel placement follows one `isDesktop` flag driven by the shared breakpoint hook, not duplicated media queries.

## 5. Component library (proposed)

| Component | Purpose | Accessibility requirement |
|---|---|---|
| `UniverseCanvas` | Root scene | `role="application"`-equivalent with documented controls |
| `NodeGlyph` | Instanced node type | Shape/icon/label; never color-only |
| `EdgeExplanation` | Typed relationship detail | Plain-language type + evidence |
| `SearchInput` | Query entry | Label, clear, keyboard submit |
| `FilterChips` | Active filters | Removable, announced |
| `PassagePanel` / `PassageSheet` | Detail | Focus management, return focus on close |
| `ResultRail` / `ListView` | Result surfaces | Semantic list, keyboard navigation |
| `StateViews` | Loading/empty/error/offline | Live-region announcements |
| `ReducedMotionGate` | Motion policy | Respects system preference |

## 6. Interaction and motion specification

| Action | Expected behavior |
|---|---|
| Search | Retrieve candidates, animate camera to region, highlight matches |
| Select concept | Focus/expand bounded neighborhood |
| Select passage | Open detail without losing camera state |
| Select work/source | Focus work and its indexed passages |
| Select edge | Explain type and evidence |
| Zoom | Reveal progressively more detail; no global layout recompute |
| Reset | Return to universe overview |
| Close detail | Return to exact previous graph state |
| Keyboard | Tab through controls, Enter/Space to select, Escape to close panel |

Camera flights are cancellable; a new search supersedes the previous one. Stale results are discarded by request ID.

## 7. Accessibility requirements

- Target **WCAG 2.2 AA**.
- Full keyboard operation of search, filters, node selection and panel.
- Visible focus ring on every interactive element; logical focus order; focus returned to trigger on panel close.
- Reduced-motion path with immediate camera changes and no nonessential animation.
- Color is never the only signal: node types use shape/icon/label; status uses text plus color.
- Contrast targets met for text and UI components.
- Screen-reader labels for nodes, edges and controls; live regions for result counts and errors.
- Touch targets meet minimum sizes; no hover-only interactions.
- 2D/list fallback with complete task parity.
- Validate with automated checks **and** a manual keyboard/screen-reader pass before signoff.

## 8. Performance and rendering budget

- WebGL2 baseline; instanced geometry; no one-component-per-node.
- Batched/simplified edges; LOD and culling; load only the active region plus neighborhood.
- Compact overview asset; stable node IDs; versioned artifacts.
- No idle continuous rendering; heavy work off the main thread.
- Targets to validate (from `SCOPE.md`): search p95 < 1.5 s, first meaningful UI < 2.5 s, stable navigation on target devices including a mid-range phone.
- Evidence required: frame trace, search benchmark, first-paint trace, device run.

## 9. Best-practice rationale

- **Progressive disclosure** prevents a dense knowledge graph from overwhelming a first-time user.
- **Recognition over recall** — visible filters, chips and labels instead of remembered commands.
- **Spatial memory** — stable node IDs and stable layout versions let returning users rebuild context.
- **Predictable feedback** — every action has an immediate visible response; no silent failures.
- **Accessible by construction** — keyboard, focus, contrast and reduced motion are designed in, not retrofitted.
- **Honest representation** — retrieval signals are labelled as signals, not confidence; generated text, if ever added, is labelled and non-canonical.

## 10. Open items blocking signoff

1. Approved color palette, type scale, spacing and motion values (D-023).
2. Approved node-type glyph vocabulary and edge visual language.
3. Approved copy for first-run hint, empty, error and offline states.
4. Approved iconography and any brand mark (none exists yet).
5. Confirmed target device list for performance signoff.
6. Confirmed contrast audit results and manual accessibility pass.
7. Confirmed exact panel/content field order for passage detail.

These must be resolved and recorded in `UI-SIGNOFF.md` before implementation begins.
