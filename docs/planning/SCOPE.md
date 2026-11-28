# Scope — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff.
> **App name:** `scrollsearch`
> **Source:** Product intent supplied by the user; engineering patterns from the reference handoff kit.

## 1. Product definition

scrollsearch is a **secular, English-first discovery platform** for exploring human wisdom across literature, philosophy and cultural traditions.

A user expresses a thought in natural language. The result is not a list of links but an **immersive 3D knowledge universe** that connects concepts, passages, works and sources with typed, explainable relationships. Search retrieves candidates and moves the camera to the relevant region; selecting a passage opens provenance-rich detail without losing the graph state.

The universe is the home screen, the search surface and the navigation system. It is **not** a dashboard with a chart attached, and **not** a quote feed.

## 2. Non-negotiable principles

1. **Graph-first** — the universe is home, search and navigation.
2. **Source-first** — every passage traces to its work, edition, translation and rights record.
3. **Secular and neutral** — no tradition is promoted, ranked or treated as the default.
4. **Similarity is not agreement** — vector proximity is a retrieval signal, never proof of shared meaning.
5. **Rights before ingestion** — online availability does not imply reuse permission.
6. **Low runtime cost** — embeddings and graph layouts are generated offline and versioned.
7. **Web first, mobile-ready** — ship and validate the website; preserve domain logic and API contracts for a later mobile client.
8. **Context over assumptions** — read these documents before changing anything.
9. **Documentation over memory** — decisions live in `DECISIONS.md`, not in chat history.
10. **Measured performance over speculation** — no capacity claims without benchmarks.
11. **Small reviewable changes** — phase-scoped commits, no automatic pushes, no silent architectural changes.

## 3. First-release scope (in)

- English natural-language search over a rights-cleared starter corpus.
- Full-screen interactive 3D universe: concept, passage, work and collection nodes.
- Typed, explainable relationships between nodes; every edge carries a type and provenance.
- Search-triggered camera navigation, highlighting and progressive reveal.
- Passage detail with text, context, work, author where known, canonical reference, translator, edition, rights and source link.
- Source/collection and work filters.
- Persistent accessible text/list alternative to the 3D view.
- Protected editorial ingestion with rights gating.
- Web delivery as a static build, with an API behind a versioned contract.

## 4. Explicitly out of scope (first release)

- Devotional or religious framing; any claim that traditions "agree".
- A chatbot that presents generated interpretations as canonical.
- Public user-generated edges or free-form graph editing.
- A graph database without a measured need.
- Native mobile before the web experience is validated.
- Ingesting everything merely because it is available online.
- Ad/subscription monetization, word game, notifications, voice/TTS, child-voice evaluation.
- Tamil/Tanglish/Hindi input modes or language-specific UI states.
- WebGPU or an alpha renderer as a launch dependency.
- Porting the legacy .NET implementation from the source repository.

## 5. MVP vertical slice

Prove one complete end-to-end path before expanding the corpus or surface area:

> One approved source → a few hundred passages → offline embeddings → one precomputed graph region → web graph↔passage interaction → one measured search evaluation.

The slice must demonstrate: rights-gated ingestion, versioned embeddings, typed relationships, bounded graph rendering, a working search-to-camera flow, a passage panel with provenance, an accessible list fallback, and passing build/tests/benchmarks. **Only after this slice passes its gate do we broaden scope.**

## 6. Web first, then mobile

| Stage | Deliverable | Condition to proceed |
|---|---|---|
| Web | Complete, validated browser experience (WebGL2 baseline) | Signoffs complete; performance and accessibility budgets met; vertical slice proven |
| Mobile | Extension of the same domain logic and API contracts to a mobile client | Web validation complete; device benchmarks and a separate ratified decision |

The web client must keep domain logic and API usage portable — no native-only dependencies on the web path — so the mobile extension reuses contracts rather than duplicating behavior.

## 7. Targets to validate (not guarantees)

These are hypotheses to measure, not commitments:

- Search API p95 < 1.5 s for the pilot corpus.
- First meaningful UI < 2.5 s on reasonable broadband.
- Stable navigation on the agreed target devices, including a mid-range phone.
- Search relevance judged by a human-reviewed benchmark, not intuition.

## 8. Constraints

- No application code until design/UI signoff.
- No source corpus, translation, commentary, audio, image or generated derivative asset is copied from the reference repository.
- No secrets, credentials, real endpoints or production configuration in documentation or source control.
- Unknown values remain `Open` in `DECISIONS.md` rather than being guessed.
