# Corpus design — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff.
> **App name:** `scrollsearch`
> **Scope:** The literature-specific data model: how a work, passage, translation, concept and relationship are represented so retrieval and the 3D universe can both use them. General infrastructure schema lives in `../design/LLD.md §6`.

## 1. Design goals

- A passage is simultaneously a **search unit**, a **display unit** and a **graph node**.
- Every passage is traceable to work, edition, translation and rights — no orphan text.
- Multiple editions and translations coexist without silently overwriting each other.
- Relationships are typed and explainable; similarity is visibly distinct from verified structure.
- Stable IDs survive re-ingestion and layout version changes.

## 2. Entity model

```mermaid
erDiagram
    COLLECTION ||--o{ WORK : contains
    WORK ||--o{ EDITION : has
    EDITION ||--o{ TRANSLATION : has
    TRANSLATION ||--o{ PASSAGE : contains
    PASSAGE ||--o{ PASSAGE_CONCEPT : tagged_by
    CONCEPT ||--o{ PASSAGE_CONCEPT : appears_in
    PASSAGE ||--o{ PASSAGE_RELATIONSHIP : from
    PASSAGE ||--o{ PASSAGE_RELATIONSHIP : to
    CONTENT_RIGHTS ||--o{ TRANSLATION : governs
    EMBEDDING ||--o{ PASSAGE : represents
    INGESTION_BATCH ||--o{ PASSAGE : produces
```

## 3. Entity definitions

| Entity | Purpose | Key fields |
|---|---|---|
| `Collection` | Neutral grouping (e.g. a shelf, tradition-agnostic) | id, slug, title, description |
| `Work` | The literary work itself | id, collection_id, title, author (nullable), era, canonical_key |
| `Edition` | A specific scholarly edition of a work | id, work_id, year, publisher, editor, status |
| `Translation` | A language rendering of an edition | id, edition_id, language, translator, version, rights_id |
| `Passage` | Atomic search/display unit | id, translation_id, canonical_ref, text_ref, segment_rule, content_hash, context_prev, context_next, publication_status |
| `Concept` | Controlled theme/idea vocabulary | id, label, description, version |
| `PassageConcept` | Association with evidence | passage_id, concept_id, evidence, reviewer, status |
| `PassageRelationship` | Typed, directed edge | id, from_id, to_id, type, evidence, provenance, reviewer, status |
| `ContentRights` | Rights record per translation/asset | id, work_id, edition_id, translation_id, status, permissions, jurisdiction, verified_at, attribution |
| `Embedding` | Vector for a passage | id, entity_id, model, provider, version, dimensions, content_hash, created_at |
| `IngestionBatch` | Reproducible import unit | id, manifest, checksums, pipeline_version, review_status, created_at |

## 4. Identity and references

- **Work identity:** canonical key derived from title + author + era, with manual disambiguation for collisions.
- **Passage identity:** stable ID from `translation_id + canonical_ref + segment_rule version`.
- **Canonical reference:** stored as structured components (book/section/chapter/verse or paragraph index) plus a display string.
- **Alignment:** parallel translations share `canonical_ref` within the same edition/work but keep distinct passage IDs.
- **Node IDs in the universe** are derived from passage/concept/work IDs and remain stable across layout versions.

## 5. Text handling

- Store normalized text for display and search; retain a pointer to the raw snapshot for audit.
- Unicode normalization applied consistently; original text pointer preserved.
- A passage is not silently truncated. If a continuation exists, display an explicit marker and link.
- Context envelope references previous/next passage IDs, used by the detail panel and for optional context-aware embedding (benchmarked, not assumed).
- No generated text is stored as passage content. Optional generated interpretations are a separate, labelled entity on a later decision.

## 6. Relationship vocabulary (proposed)

| Type | Category | Meaning | Source |
|---|---|---|---|
| `PART_OF` | Structural | Passage belongs to a chapter/section/work | Source structure |
| `TRANSLATION_OF` | Structural | Translation corresponds to an original passage | Editorial |
| `EXEMPLIFIES` | Editorial | Passage illustrates a concept | Reviewed |
| `ATTRIBUTED_TO` | Editorial | Attribution link to author/source | Verified metadata |
| `CONTRASTS_WITH` | Editorial | Deliberate contrast between passages | Reviewed |
| `CURATED_THEME` | Editorial | Curated thematic grouping | Reviewed |
| `SIMILAR_TO` | Model-derived | Vector proximity signal | Embedding model |

**Rules:** closed vocabulary; `SIMILAR_TO` is visually distinct and never presented as agreement or authority; adding a type requires a schema/decision change.

## 7. Rights and publication model

- Rights are checked per original work, edition, translation, annotations and derivative assets.
- Publication status is per passage/translation, not per work — a work can be partly available.
- Rights and publication predicates are applied **before** search results are exposed, not as a display-time filter.
- Detail hydration is separate: search returns IDs and neutral signals; permitted text is fetched on selection.

## 8. How the corpus serves retrieval

- Search operates on passage embeddings + lexical text + metadata filters.
- Concept and structural edges supply explainable connections for the graph; they are not ranking authority.
- Stable IDs let results map directly to graph nodes and to layout coordinates.
- Diversity across works/collections is computed from work/collection metadata, not from tradition labels.

## 9. How the corpus serves the universe

- Node types: `collection`, `work`, `concept`, `passage`.
- Node size can encode a measured importance signal (e.g. link count) but never tradition preference.
- Edge types map to the relationship vocabulary; visual treatment distinguishes structure, editorial and model-derived edges.
- Layout is computed offline from this graph and stored as versioned artifacts keyed by stable node IDs.
- Only the active region and its neighborhood are loaded at runtime.

## 10. Versioning

- Translation and passage rows are versioned, never overwritten.
- Embeddings are versioned by model/version/dimensions/content hash, with one index per version.
- Layout artifacts are versioned with manifest and checksums.
- A published version can be rolled back atomically.

## 11. Open decisions

Concept vocabulary content, relationship type set, canonical reference rules per source, alignment policy, context-aware embedding, and importance signals for node sizing are `Open` in `../planning/DECISIONS.md`.
