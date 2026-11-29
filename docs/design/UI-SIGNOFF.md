# UI / Design signoff record — scrollsearch

> **Status: PENDING — NOT SIGNED.**
> **Gate:** No application code, dependency installation or repository setup may begin until every required approval below is recorded.
> **App name:** `scrollsearch`
> **Related:** `UI-DESIGN.md`, `HLD.md`, `LLD.md`, `../planning/DECISIONS.md`, `../planning/ROADMAP.md`.

## 1. Purpose

This record captures the review and approval of the scrollsearch planning and design package. It is the evidence that the agreed design is ready to be built — including the **best design and UI** direction for the product — and it is the place where every signoff is explicitly granted, dated and attributable.

An empty approval field means **not approved**. Silence is never treated as consent.

## 2. Scope of this signoff

| Item | Document | Signed off? |
|---|---|---|
| Product scope and MVP slice | `../planning/SCOPE.md` | ☐ Pending |
| Roadmap and phase gates | `../planning/ROADMAP.md` | ☐ Pending |
| Decision register status changes | `../planning/DECISIONS.md` | ☐ Pending |
| High-Level Design | `HLD.md` | ☐ Pending |
| Low-Level Design | `LLD.md` | ☐ Pending |
| UI / Design specification | `UI-DESIGN.md` | ☐ Pending |
| Neural-unfold interaction model | `NEURAL-UNFOLD-PLAN.md` | ☐ Pending |
| Design tokens and visual identity | `UI-DESIGN.md §2` | ☐ Pending |
| 3D rendering + world-class UX bar | `NEURAL-UNFOLD-PLAN.md §7` | ☐ Pending |
| Dual theme toggle (light + dark) | `UI-DESIGN.md §2.1` | ☐ Pending |
| Accessibility baseline | `UI-DESIGN.md §7` | ☐ Pending |

## 3. Prerequisites (must exist before review)

- [ ] `SCOPE.md`, `ROADMAP.md`, `DECISIONS.md`, `HLD.md`, `LLD.md`, `UI-DESIGN.md` all present and internally consistent.
- [ ] Every `Open` decision that blocks phase 0/1 either resolved in `DECISIONS.md` or explicitly deferred with an owner.
- [ ] Proposed wireframes / visual references for universe, search, detail panel and list fallback attached or linked.
- [ ] Design token sheet (color, type, spacing, radius, elevation, motion) attached or linked.
- [ ] Accessibility checklist and contrast results attached or linked.
- [ ] Target device list for performance validation agreed.

## 4. Review checklist

### 4.1 Product and scope

- [ ] App name is `scrollsearch` everywhere; no inherited product names remain in project docs.
- [ ] Graph-first promise is preserved: universe is home, search surface and navigation.
- [ ] MVP vertical slice is concrete and achievable before scope expansion.
- [ ] Out-of-scope list is explicit (no devotional framing, no generated canonical text, no agreement claims, no graph DB without need, no native mobile in first release).
- [ ] Web-first → mobile-extension sequence is agreed.

### 4.2 Architecture

- [ ] HLD boundaries are clear: renderer is presentation only; Worker is the only gateway; retrieval is separate from layout.
- [ ] Runtime path is `1 request → 1 query embedding → 1 hybrid search → 1 response`, with no LLM.
- [ ] Data ownership, versioning and rights gating are defined.
- [ ] Security model: default-deny RLS, no client secrets, audited privileged actions.
- [ ] Web contracts are portable to a later mobile client.

### 4.3 Low-level design

- [ ] Module layout, shared contracts, state boundaries and query keys are defined.
- [ ] API route table, validation, error envelope, caching, rate limits and cancellation are defined.
- [ ] Schema, relationships, embedding metadata and RLS sketch are defined.
- [ ] Offline ingestion, manifest and layout artifact contracts are defined.
- [ ] Test layers and evidence standard are defined.

### 4.4 UI / visual design

- [ ] Visual direction approved: deep navy/indigo environment, restrained lighting, neutral treatment across traditions.
- [ ] Design tokens approved (color roles, type scale, spacing, radii, elevation, motion, breakpoints).
- [ ] Node types distinguishable without color alone; edge types explained by type and evidence.
- [ ] Surface specs approved: universe, search, cluster, passage detail, filters, list fallback, saved, auth, and all states.
- [ ] Passage detail includes text, work, author if known, canonical reference, translator, edition, rights and source link.
- [ ] Panel/sheet behavior preserves graph state on close.
- [ ] Empty/error/offline states are honest and actionable; no forced top hit.
- [ ] Motion is purposeful, cancellable and reduced-motion aware; no idle continuous rendering.
- [ ] 3D WebGL2 universe uses bloom-style core/ring1/ring2/ring3 unfolding with re-centring and pruning.
- [ ] Both themes implemented as independent token sets with a persistent user toggle and AA contrast in each.
- [ ] World-class polish bar met: lighting/depth, typography over scene, micro-interactions, complete states, 60fps on target devices.
- [ ] Home page is a live WebGL universe with a clearly visible astronaut and distant spacecraft — not a copied reference layout.
- [ ] One orchestrated entrance; motion answers user input only; reduced-motion and skip-transition controls work.
- [ ] Interface is minimal and legible: no crowded HUD, no tiny or low-contrast text.
- [ ] Search journey is brief, cinematic, skippable, and uses real retrieval results only.
- [ ] Typed nodes (concept/passage/work/author/theme) and typed edges are labelled; similarity is never presented as agreement.
- [ ] Reading panel text is flat, scrollable, provenance-rich, and restores exact camera state on close.
- [ ] 2D/list fallback verified on a device without comfortable WebGL.

### 4.5 Accessibility

- [ ] WCAG 2.2 AA target accepted.
- [ ] Full keyboard operation, visible focus, logical order, focus returned on panel close.
- [ ] Screen-reader labels and live regions specified.
- [ ] Touch-target sizes and no hover-only interactions.
- [ ] 2D/list fallback has full task parity.
- [ ] Manual keyboard/screen-reader pass completed, not just automated checks.

### 4.6 Security, rights and operations

- [ ] Rights-before-ingestion accepted; publication blocked without verified rights.
- [ ] No source corpus, translation, commentary, audio, image or brand asset copied from the reference repository.
- [ ] No secrets, credentials, real endpoints or production configuration in docs or source control.
- [ ] Environments, health check, backup/restore/rollback and observability defined.

### 4.7 Documentation hygiene

- [ ] No `TBD` value silently filled from the source repository.
- [ ] No inherited `Accepted` status treated as approval for scrollsearch.
- [ ] Every architectural choice has an entry in `DECISIONS.md`.
- [ ] Reading order and change rules in `docs/README.md` are clear.

## 5. Approvals

> No name, date or signature has been supplied yet. All fields are intentionally blank.

| Role | Name | Decision | Date | Signature |
|---|---|---|---|---|
| Product owner | — | ☐ Approved ☐ Rejected ☐ Changes requested | — | — |
| Design / UI approver | — | ☐ Approved ☐ Rejected ☐ Changes requested | — | — |
| Engineering lead | — | ☐ Approved ☐ Rejected ☐ Changes requested | — | — |
| Security / rights reviewer | — | ☐ Approved ☐ Rejected ☐ Changes requested | — | — |
| Accessibility reviewer | — | ☐ Approved ☐ Rejected ☐ Changes requested | — | — |

**Overall gate status:** ⛔ **Not approved — implementation must not start.**

## 6. Blocking questions to resolve before signoff

1. Who are the named approvers for each role in §5?
2. What are the approved concrete token values (colors, type, spacing, motion)?
3. What node-type glyph vocabulary and edge visual language are approved?
4. What copy is approved for first-run, empty, error and offline states?
5. What is the agreed target device list for performance validation?
6. Which `Open` decisions in `DECISIONS.md` must be resolved now versus deferred?
7. Is there an approved brand mark, or is scrollsearch text-only for launch?

## 7. Revision history

| Date | Revision | Author | Notes |
|---|---|---|---|
| 2026-11-28 | v0.1 | Planning session | Initial draft; all approvals pending |

## 8. After approval

1. Mark the overall gate as approved in §5 with date and approver names.
2. Change resolved items from `Open`/`Planning baseline (Proposed)` to `Approved` in `DECISIONS.md`, with date, owner and evidence.
3. Update `ROADMAP.md` status: planning complete, phase 0 may begin.
4. Only then may implementation start — web first, mobile later.
