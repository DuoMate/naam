# Data acquisition plan — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff. No source text is copied by this document.
> **App name:** `scrollsearch`
> **Governing rule:** **Rights before ingestion.** Online availability is not permission to reuse. This is a hard gate, not a preference.

## 1. What we are acquiring

We need a corpus of **rights-cleared, authoritative passages** from ancient and literary works, with enough metadata that every passage can be traced to a work, edition, translation and rights record, and embedded for search.

We acquire **passages plus provenance**, not "everything available". A small, high-quality, rights-cleared corpus beats a large questionable one.

## 2. Source policy

### 2.1 Source classes to evaluate (not yet approved)

| Class | Examples of candidates | Default posture |
|---|---|---|
| Public-domain original texts | Ancient works whose original text is out of copyright | Candidate — verify edition and jurisdiction |
| Scholarly / public-domain translations | Older translations with expired copyright | Candidate — verify translator rights and edition |
| Creative Commons or explicitly licensed corpora | Institutional editions, open educational resources | Candidate — verify license terms and attribution |
| Structured metadata sources | Wikidata/DBpedia-style knowledge bases for authors, works, eras, references | Candidate — metadata only, not passage text |
| APIs with published terms | Provider APIs with clear reuse terms | Candidate — respect terms, rate limits and attribution |
| Unlicensed modern translations, commentaries, footnotes, audio, images | — | **Excluded** until a verified rights record exists |
| Personal data, scraped accounts, credential-gated content | — | **Excluded** outright |

No source is approved by this document. Each candidate gets a **source evaluation record** before any ingestion.

### 2.2 Source evaluation record (required per source)

- Source name, canonical URL, publisher/owner.
- Exact license or rights statement, jurisdiction, verification date, verifier.
- Whether the *original work*, *edition*, *translation*, *annotations* and *derivative assets* are separately cleared.
- Terms of use, robots.txt posture, rate limits, attribution requirements.
- Extraction method and whether it is permitted.
- Quality assessment (OCR/transcription accuracy, completeness, structural fidelity).
- Decision: `Approved` / `Rejected` / `Needs clarification` — with owner and date.

**Stop and ask when rights are unclear.** Do not fill ambiguity with an assumption.

## 3. Acquisition pipeline

```mermaid
flowchart LR
    A[Source evaluation + rights approval] --> B[Polite fetch]
    B --> C[Immutable raw snapshot + checksum]
    C --> D[Parse / extract structure]
    D --> E[Normalize + canonical references]
    E --> F[Segment into passages]
    F --> G[Enrich metadata + concepts]
    G --> H[Validation + dedupe + rights gate]
    H --> I[Stage batch + manifest]
    I --> J[Editorial review]
    J --> K[Publish version]
```

### 3.1 Stage detail

| Stage | Responsibility | Evidence emitted |
|---|---|---|
| Source evaluation | Rights and terms verification | Signed evaluation record |
| Fetch | Polite, rate-limited retrieval; respect robots.txt and terms; identifiable user agent; no auth bypass | Fetch log, URLs, timestamps |
| Raw snapshot | Immutable archive of exactly what was retrieved | Checksum, retrieval date, source URL |
| Parse | Extract structure: book/chapter/section/verse or paragraph boundaries, headings, notes separation | Parse report, unresolved structures |
| Normalize | Unicode normalization, whitespace, reference formatting, language tagging; preserve original alongside normalized | Before/after sample, ruleset version |
| Segment | Split into passage-sized units with stable IDs and canonical references | Segmentation rule, passage count |
| Enrich | Work/edition/translation links, era, author, translator, source link, attribution | Completed metadata record |
| Concept mapping | Controlled vocabulary / theme tags, proposed relationships | Proposal list for review |
| Validate | Schema checks, alignment checks, duplicate detection, rights gate | Validation report, blocked rows |
| Stage | Write batch with manifest, checksums, pipeline version | Manifest, checksum, batch ID |
| Editorial review | Human review of sample or all contested rows | Reviewer, date, decision |
| Publish | Atomically make a version visible to search | Publication record, version |

### 3.2 Robustness and politeness

- Per-source connectors, never a generic "scrape everything" crawler.
- Exponential backoff with jitter; circuit breakers; hard concurrency caps.
- Cache and reuse raw snapshots; never re-fetch unnecessarily.
- Idempotent by content hash — rerunning a batch must not duplicate rows.
- Monitored failures with alerts; no silent partial ingestion.
- No personal data collection; no circumvention of access controls.

## 4. Segmentation model

The **passage** is the atomic search and display unit.

- Preserve the source hierarchy: work → book/section → chapter → stanza/verse or paragraph.
- Assign a stable canonical reference (e.g. work + book + chapter + verse) where the source provides one; generate a deterministic fallback ID otherwise.
- Store the passage text plus a bounded **context envelope** (previous and next passage references) for display — do not concatenate context into the embedded text unless explicitly designed.
- Keep translation alignment: a passage links to its work/edition/translation, and parallel translations are separate records linked by the same canonical reference.
- Never create misleading truncation: if a passage is cut, display an explicit continuation marker.
- Record segmentation rule and pipeline version with every passage.

## 5. Enrichment and relationships

### 5.1 Metadata per passage

`work, edition, translation, language, canonical reference, author (if known), translator, era, collection, source URL, retrieval date, attribution, rights ID, publication status, segmentation rule, pipeline version, content hash`.

### 5.2 Concept and relationship vocabulary

- A controlled concept/theme vocabulary, proposed and reviewed — not free-form tags.
- Typed, directed relationships with provenance: structural (`PART_OF`, `TRANSLATION_OF`), editorial (`EXEMPLIFIES`, `ATTRIBUTED_TO`, `CONTRASTS_WITH`, `CURATED_THEME`) and model-derived (`SIMILAR_TO`).
- **Model-derived edges are visibly distinct** from verified ones and never imply agreement.
- Every edge records evidence, reviewer and source. Untyped similarity edges alone are not authorisation for a claim.

## 6. Vectorization inputs

- Embed at **passage granularity**; keep a stable `entity_id` and content hash.
- Each vector records `model, provider, version, dimensions, content_hash, created_at`.
- One index per embedding model/version — never mix models in one index.
- Input text is the rights-cleared passage; optionally a structured prefix (work + reference) if benchmarked — keep it consistent across the corpus.
- English-first. If additional languages are introduced later, use a documented multilingual model decision or separate indexes; do not silently mix.
- Embeddings are generated **offline** in the batch pipeline. At runtime only the query embedding is produced.
- Model changes trigger a controlled, versioned re-embedding cycle; the previous index stays available for rollback until the new one is validated.

## 7. Quality gates

A batch may not publish unless:

1. Every passage has a rights record with `Approved` status and attribution.
2. Every passage resolves to a work, edition and translation.
3. Schema and Unicode validation pass; no unresolved structural errors.
4. Duplicates and near-duplicates are detected and resolved.
5. Alignment checks pass for parallel translations.
6. A human-reviewed sample (or all contested rows) is approved.
7. The embedding metadata is complete and consistent with the index version.
8. The manifest and checksums verify.

Failure at any gate blocks publication; rollback restores the previous version.

## 8. Corpus rollout

| Step | Corpus | Purpose |
|---|---|---|
| 1 | One rights-cleared work, a few hundred passages | Prove the full pipeline and the MVP vertical slice |
| 2 | One collection, several works | Test cross-work search and graph regions |
| 3 | Multiple collections / traditions | Test cross-literature retrieval, neutrality and diversity |
| 4 | Broader expansion | Only after evaluation and rights review pass at each prior step |

Do not bulk-ingest before step 1 passes its gate.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Copyright in translations/commentaries not obvious | Verify each layer separately; stop and ask when unclear |
| Source terms change or scraping is disallowed | Per-source evaluation; prefer licensed/API sources; archive only what is permitted |
| OCR/transcription errors corrupt search | Quality sampling, structural validation, editorial review |
| Duplicates and conflicting editions | Canonical references, content hashes, edition versioning |
| Segmentation destroys context | Context envelope, explicit continuation markers, display-side context |
| Mixing embedding models corrupts retrieval | Versioned indexes and metadata; controlled re-embedding |
| Bulk ingestion hides errors | Small-batch rollout with gates and rollback |

## 10. Open decisions

Source list, license interpretations, extraction methods, segmentation rules per source type, embedding model, concept vocabulary, and the editorial review policy are all `Open` in `../planning/DECISIONS.md` until approved.
