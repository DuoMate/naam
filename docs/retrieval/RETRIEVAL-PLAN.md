# Retrieval plan — scrollsearch

> **Status:** DRAFT — planning baseline, pending signoff.
> **App name:** `scrollsearch`
> **Question this answers:** given a word, phrase, sentence or question, how do we return the **best matching passages across literature**, honestly and fast, without an LLM on the request path?

## 1. Retrieval contract

**Runtime path (fixed):**

> `1 request → 1 query embedding → 1 hybrid search → 1 bounded response`

No LLM, no agent, no multi-step reasoning on the retrieval path. Optional generated interpretations are a separate, later, labelled capability and never influence ranking.

## 2. Query types we must support

| Type | Example | Strategy |
|---|---|---|
| Single word | "justice" | Lexical + vector + concept expansion |
| Phrase | "the beginning of all things" | Phrase-aware lexical + vector |
| Sentence / question | "what does it mean to act without attachment?" | Query embedding + lexical keywords + concept mapping |
| Canonical reference | "work 2, chapter 3, verse 5" | Structured reference parser → direct lookup |
| Concept/theme | "courage" | Concept vocabulary expansion + vector |
| Filter-scoped | "similar passages in this collection" | Metadata filter + vector/lexical |
| No-result | out-of-corpus question | Honest empty state; no forced top hit |

## 3. Query understanding (lightweight, deterministic)

Performed in the Worker before retrieval — no generative model:

1. **Normalize:** Unicode normalization, case folding, whitespace, diacritic handling appropriate to the corpus language.
2. **Detect intent:** reference lookup vs free-text vs filter-scoped.
3. **Parse structured references:** recognize book/chapter/verse-style strings and route to direct lookup.
4. **Tokenize and clean:** stopwords handled in the lexical index; preserve phrase intent for phrase queries.
5. **Concept expansion:** map terms to the controlled concept vocabulary (human-curated synonyms only). Expansion is a recall aid, recorded in the response explanation — not a hidden reinterpretation.
6. **Validate:** non-empty query, max length, clamp `limit`, whitelist filter values.

## 4. Hybrid retrieval

```mermaid
flowchart LR
    Q[Normalized query] --> E[One query embedding]
    Q --> L[Lexical search - full text + phrase + fuzzy]
    Q --> C[Concept expansion + metadata filters]
    E --> V[Vector search - pgvector cosine]
    V --> F[Fuse candidates]
    L --> F
    C --> F
    F --> G[Rights + publication filter]
    G --> D[Diversify across works/collections]
    D --> B[Bounded response - IDs + signals]
```

### 4.1 Components

| Signal | Implementation | Purpose |
|---|---|---|
| Vector | pgvector cosine over passage embeddings; HNSW only after measurement | Conceptual/semantic matches across different wording |
| Lexical | PostgreSQL full-text with ranking, phrase matching, trigram fuzzy fallback | Exact words, names, canonical terms, typo tolerance |
| Metadata | Collection, work, era, language, publication status, rights | Scope and safety filters |
| Concept | Controlled vocabulary expansion | Recall for theme-level queries |

### 4.2 Fusion and ranking (proposed)

- Gather a bounded candidate pool from each signal (e.g. top N per signal; N `Open` until benchmarked).
- Fuse with **reciprocal rank fusion** (RRF) or a weighted score — weights chosen by evaluation, not intuition.
- Apply rights and publication filters **before** exposure.
- **Diversify:** cap the number of passages per work/collection in the final list so one work cannot dominate "across literature" results. Use a diversity method (e.g. maximal marginal relevance) tuned by evaluation.
- Keep a stable tie-breaker (canonical reference) for deterministic ordering.
- Return IDs, node types, region IDs and **neutral signals** — never raw vectors, never "confidence", never "agreement".

### 4.3 Cross-literature behavior

- Default search spans all approved works; filters narrow it.
- No tradition is boosted, ranked or made the default.
- Diversity is computed from work/collection metadata, not tradition labels.
- Different works with similar passages are presented as **parallel candidates**, not as evidence that sources agree.
- Selected edges in the graph explain type and evidence; model-derived similarity is visibly distinct.

## 5. Optional reranking (off by default)

A cross-encoder reranker may be added only if a measured relevance gain justifies the added latency and cost. It would operate on the bounded candidate pool, never on the full corpus, and its use must be recorded in `../planning/DECISIONS.md` and benchmarked. **Default: disabled.**

## 6. Caching and cost

- Cache by `normalized query + filters + index version`; single-flight in-flight dedup.
- TTL and cache bounds are `Open` until measured.
- One query embedding per request; query embeddings are the only per-request inference cost.
- Bounded response payloads; no N+1 hydration — detail is fetched separately by ID.
- No keep-warm or polling. Free-tier first; billing alerts as guard.

## 7. Failure and edge behavior

| Case | Behavior |
|---|---|
| Empty / overlong query | Validation error with field-level message |
| Unsupported filters | Rejected or ignored per whitelist; never passed to SQL |
| No results | Honest empty state with scope explanation and filter-suggestion |
| Ambiguous results | Show parallel candidates with signals, no claim of a single answer |
| Stale/aborted request | Discard by request ID; no error-level log for client abort |
| Provider failure | Safe error + request ID; no fallback that changes ranking silently |

## 8. Evaluation

### 8.1 Dataset

- Real candidate questions from users/editorial team.
- Expected passages per query (gold set), including multiple acceptable answers.
- Ambiguous queries, cross-literature queries, canonical-reference lookups and no-result queries.
- Each record: query, filters, expected IDs, acceptability notes, reviewer, date, corpus version.

### 8.2 Metrics

| Metric | Why |
|---|---|
| precision@k / recall@k | Are the right passages retrieved? |
| MRR / nDCG | Is the best passage ranked high? |
| Diversity across works | Does "across literature" actually hold? |
| No-result correctness | Honest empty vs false hit rate |
| p95 latency | Performance target validation |
| Cost per query | Free-tier / low-cost principle |
| Editorial review outcome | Human judgment, not just offline numbers |

### 8.3 Gate

Retrieval is not "done" until a human-reviewed benchmark meets the agreed threshold and latency/cost are measured. Thresholds are `Open` until signed off.

## 9. Result → universe handoff

1. Response includes `nodeId`, `type`, `regionId` and neutral signals.
2. Web client maps `regionId` to a versioned layout artifact via `/v1/universe/manifest` and `/v1/universe/region/:id`.
3. Camera animates to the relevant region; matching nodes highlight.
4. User clicks a node → passage detail is hydrated via `GET /v1/passages/:id` after rights filtering.
5. The graph state is preserved when the detail panel closes.

## 10. Open decisions

Embedding model/dimensions, candidate pool size, fusion weights, diversity method and cap, cache TTL, reranker use, thresholds, and concept-expansion vocabulary are `Open` in `../planning/DECISIONS.md`.
