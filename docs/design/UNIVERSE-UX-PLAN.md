# Universe UX plan — scrollsearch

> **Status:** DRAFT — design proposal, pending signoff.
> **App name:** `scrollsearch`
> **Question this answers:** how do we present retrieved literature so users are drawn in, can traverse it naturally, and can click a phrase or verse to read it — without sacrificing performance or accessibility?
> **Companion:** `UI-DESIGN.md` (tokens, surfaces, a11y), `HLD.md` / `LLD.md` (architecture), `../retrieval/RETRIEVAL-PLAN.md`.

## 1. Experience thesis

The universe is **not a visualization of search results**. It is the product: a navigable, atmospheric knowledge space where searching changes the camera, concepts form regions, works form constellations, and a passage is a clickable destination with provenance attached.

Immersion comes from **depth, scale, light and motion with meaning** — not from decorative animation or dense effects. Every visual flourish must either aid orientation, signal a state, or reinforce source-first trust.

## 2. Visual mapping

| Data | Visual | Rule |
|---|---|---|
| Collection | Broad region / constellation | Neutral grouping, no tradition emphasis |
| Work | Cluster anchor / constellation of its passages | Size from measured importance, never preference |
| Concept | Node forming thematic neighborhoods | Distinct glyph from passage |
| Passage | Clickable node / verse point | Shape+icon+label; never color alone |
| Structural edge (`PART_OF`, `TRANSLATION_OF`) | Solid line, subtle | Layout backbone |
| Editorial edge (`EXEMPLIFIES`, `CONTRASTS_WITH`, `CURATED_THEME`) | Distinct line style + label | Opens explanation on selection |
| Model-derived `SIMILAR_TO` | Dashed / visibly different | Labelled as a signal, never agreement |

## 3. Traversal model

```mermaid
stateDiagram-v2
    [*] --> Universe
    Universe --> Cluster: search / select concept
    Cluster --> Neighborhood: focus / zoom
    Neighborhood --> Passage: click node
    Passage --> Neighborhood: close detail
    Neighborhood --> Cluster: zoom out
    Cluster --> Universe: reset
    Passage --> Universe: reset
```

### 3.1 Levels of detail

| Level | What the user sees | Interaction |
|---|---|---|
| **Universe** | Broad landscape of regions, sparse labels, constellation silhouettes | Search, filter, pick a region, reset |
| **Cluster** | Focused work/theme region, concepts and passage groups, edges appear | Zoom, expand neighborhood, pick a passage |
| **Neighborhood** | Bounded set of related passages, labels legible, edges explained | Click a verse, browse context |
| **Passage detail** | Text with provenance and rights, floating over preserved graph | Read, navigate adjacent passages, save |

Progressive reveal is driven by zoom/focus, not by recomputing a global layout.

## 4. Search → universe → verse flow

1. User types a word, phrase, sentence or question into the in-scene search control.
2. Retrieval returns bounded results with `nodeId`, `type`, `regionId` and neutral signals.
3. Camera animates to the relevant region; matching nodes highlight and surrounding nodes recede but remain visible.
4. Cluster labels and edges progressively reveal as the camera settles.
5. User clicks a passage node → the detail surface opens with:
   - passage text and canonical reference,
   - work, author if known, translator, edition, era,
   - rights and attribution line, source link,
   - context (previous/next passage),
   - related concepts and typed edges,
   - a neutral "why this matched" signal.
6. Closing detail returns to the **exact** camera and graph state; nothing resets silently.
7. A persistent reset control returns to the universe overview.

## 5. Immersion techniques (with discipline)

| Technique | Purpose | Constraint |
|---|---|---|
| Depth fog / atmospheric perspective | Convey scale and distance | Text stays legible; no washout |
| Restrained lighting and subtle node glow | Draw the eye to focused nodes | No per-node dynamic lights; instancing only |
| Camera easing on focus | Make navigation feel intentional | Cancellable; reduced-motion uses immediate cut |
| Constellation silhouettes at overview | Make works feel like places | Derived from precomputed layout, not live simulation |
| Layered edge simplification | Reveal structure without clutter | Batch/simplify at distance |
| Sparse labels, progressive reveal | Avoid wall-of-text | Labels only at appropriate zoom |
| Scrim behind detail text | Keep reading comfortable | Never hide the graph entirely on desktop |
| Neutral palette across traditions | Reinforce secular stance | No tradition-specific accent or hierarchy |

**Explicitly excluded:** idle continuous animation, autoplay motion, heavy post-processing as a dependency, audio/voice, gamification, devotional imagery, and any visual claim that sources "agree".

## 6. Click targets and navigation aids

- Passage nodes, concept nodes, work anchors, edges, result rail items and list rows are all clickable/keyboard-activatable.
- Hover/focus shows a short label preview; selection opens detail.
- A compact minimap or breadcrumb shows current region and path back.
- Reset and back controls are always available.
- Deep links encode region/node where practical so a user can return to a passage.
- Touch targets meet minimum sizes; no hover-only affordances.

## 7. Performance as part of the experience

- WebGL2 baseline; instanced meshes, no one-component-per-node.
- LOD and culling; load only active region plus neighborhood.
- Compact overview asset for universe level; versioned layout artifacts with stable IDs.
- Render on demand, not continuously; heavy work off the main thread.
- Cancel in-flight work when the user searches again or resets.
- Benchmark on desktop and a mid-range phone; frame budget is a signoff criterion.

## 8. Accessibility and inclusion

- Full keyboard traversal with visible focus and logical order.
- `prefers-reduced-motion` replaces camera flights with immediate transitions and removes nonessential motion.
- Node types distinguishable without color; edges labelled by type.
- Screen-reader labels for nodes, edges and controls; live region announces result counts and errors.
- **2D/list fallback with full task parity** — the universe is never the only path to a verse.
- WCAG 2.2 AA contrast for text over the scene via scrim/surface treatment.
- No tradition is promoted, ranked or used as a default filter.

## 9. Measurement of the experience

| Question | Measure |
|---|---|
| Can users find a verse quickly? | Task success and time-to-detail in moderated sessions |
| Is traversal understandable? | Path analysis, reset/back usage, confusion events |
| Does the visual hold up on devices? | Frame budget, first meaningful UI, device runs |
| Is it inclusive? | Keyboard/screen-reader audit, fallback usage, contrast check |
| Is retrieval honest? | Whether users mistake similarity for agreement (must be zero by design) |

## 10. Signoff requirements

Before implementation, this plan needs:

- Approved node glyph vocabulary and edge visual language.
- Approved camera/transition choreography and reduced-motion behavior.
- Approved passage detail content order and "why this matched" wording.
- Approved target device list and frame/UI budgets.
- Completed accessibility review and contrast check.

These feed `UI-SIGNOFF.md`. Until signed, this remains a proposal.
