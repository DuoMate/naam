# scrollsearch — planning & design documentation

> **Status:** DRAFT — planning phase only. **No application code is to be written until the design/UI signoffs in `design/UI-SIGNOFF.md` are approved.**
> **Created:** 2026-11-28
> **App name:** `scrollsearch` (confirmed as the app name)

## Purpose

This folder is the single source of truth for **what we are going to build and how**, before any implementation starts. It contains the product scope, phased roadmap, decision record, high-level design (HLD), low-level design (LLD), design/UI specification and the signoff record.

Nothing here is an implementation artifact. Documents are written to be reviewed, amended and **signed off** before the build begins.

## Source material boundary

The `handoff/` kit supplied with `thirukkuralsearch-main.zip` is **reference only**. It is a generalized pattern library from a different product (Thirukkurally) and contains many items explicitly marked `TBD` or `Proposed`.

Rules when using it:

- **Copy patterns, never product artifacts** (no corpus, translations, references, media, brand assets, credentials or production configuration).
- **Never inherit a decision status.** A pattern marked `Accepted` in the source is still only `Proposed` for scrollsearch until recorded as such in `planning/DECISIONS.md` and approved.
- If a source document conflicts with this project's documented scope or principles, **this documentation wins**.
- No value in these docs may be filled in with a source-repository value just because it exists there; unknown values stay `Open`.

## Reading order

1. `planning/SCOPE.md` — what is and is not in scope, and the MVP vertical slice.
2. `planning/DECISIONS.md` — what is proposed, what is open, and what is actually approved.
3. `planning/ROADMAP.md` — phases, gates and evidence required to pass each gate.
4. `design/HLD.md` — high-level design: system context, architecture, data, security, deployment, NFRs.
5. `design/LLD.md` — low-level design: modules, contracts, schemas, components, algorithms, tests.
6. `design/UI-DESIGN.md` — design system, screens, layouts, interaction, accessibility, performance budget.
7. `design/UNIVERSE-UX-PLAN.md` — how users traverse the graph from search to a clickable verse.
8. `design/NEURAL-UNFOLD-PLAN.md` — **current interaction model**: search → seed + literature halo → click to unfold sub-neural nodes → read.
9. `data/DATA-ACQUISITION-PLAN.md` — how we source, vet, scrape and vectorize the literature corpus.
10. `data/CORPUS-DESIGN.md` — the literature data model: works, passages, editions, concepts, relationships.
11. `retrieval/RETRIEVAL-PLAN.md` — how a word/sentence returns the best match across literature.
12. `design/UI-SIGNOFF.md` — review checklist and approval record.

> `NEURAL-UNFOLD-PLAN.md` is now the detailed traversal model. Where it conflicts with the simpler zoom-based traversal in `UNIVERSE-UX-PLAN.md`, **NEURAL-UNFOLD-PLAN.md wins** pending signoff.

## Document index

| Document | Answers |
|---|---|
| `planning/SCOPE.md` | What are we building? What is explicitly out? What is the MVP slice? |
| `planning/ROADMAP.md` | In what order, with which gates and evidence? |
| `planning/DECISIONS.md` | Which choices are proposed, open or approved? |
| `design/HLD.md` | What are the major parts and how do they fit together? |
| `design/LLD.md` | How is each part actually structured, contracted and tested? |
| `design/UI-DESIGN.md` | What should it look and feel like, on every viewport and state? |
| `design/UNIVERSE-UX-PLAN.md` | How does a user move from search to a clickable passage or verse? |
| `design/NEURAL-UNFOLD-PLAN.md` | How does a search result unfold into sub-neural nodes with literature results? |
| `data/DATA-ACQUISITION-PLAN.md` | Where does the corpus come from, and how is it vetted, scraped and vectorized? |
| `data/CORPUS-DESIGN.md` | How are works, passages, editions, concepts and relationships modelled? |
| `retrieval/RETRIEVAL-PLAN.md` | How does a word or sentence find the best match across literature? |
| `design/UI-SIGNOFF.md` | Who approved what, against which checklist, with what evidence? |

## Change rules

- Keep changes small, reviewable and phase-scoped.
- Update the affected document(s) in the same change — never leave docs stale.
- Architectural, schema, API, dependency, hosting or deployment changes require an entry in `planning/DECISIONS.md` and an updated signoff.
- No push or publication without explicit approval.
- Record evidence for every completed gate (review, test result, benchmark, screenshot or signed decision).

## Build sequence agreed with the user

> **Plans first, code later.**

1. Draft and sign off all planning and design documentation (this phase).
2. Build the **web application** end to end.
3. **Extend to mobile** only after the web experience is validated.

No implementation work begins before step 1 is signed off.
