# scrollsearch — clickable wireframes

> **Purpose:** UI/UX review only. Static HTML + CSS with placeholder values. No application code, no backend, no data corpus.

## How to open

> The home page loads Three.js 0.185.1 as an ES module from a CDN, so the browser needs network access on first load. Without WebGL it falls back to a static CSS universe. Interactions: drag to orbit, scroll to zoom, hover/click a star, theme toggle in the top-right, search flies the camera to a matching node.

Serve the folder (recommended for ES modules):

```bash
cd /workspaces/naam/wireframes
python3 -m http.server 8080
# then visit http://localhost:8080/
```

## What to review

| # | Page | What to check |
|---|---|---|
| 1 | `index.html` | **Live 3D WebGL universe on the home page**: starfield, glowing core, typed orbiting nodes, frosted-glass submerged controls, raycast picking, camera fly on search |
| 2 | `universe.html` | Seed at origin, 6 ring-1, 12 ring-2, faint ring-3, typed edges, legend, zoom, expand CTA |
| 3 | `expanded.html` | Re-centring: new core, frontier ring, arrival glow, path back to seed, pruning hint, undo |
| 4 | `detail.html` | Passage panel: text, reference, work, author, edition, translator, rights, source, 4 concept chips, close/Esc |
| 5 | `list.html` | Accessible fallback: breadcrumbs, nested unfold, task parity, same detail destination |
| 6 | `states.html` | LoadingUnfold, no-result, error with request ID, offline/partial with version |
| 7 | `saved.html` | Saved passages, own rows only, saved markers on map |

## Try these traversals

1. **Empty → search → universe → expand → detail → close**
   `index.html` → (type or click a chip) → `universe.html` → *Expand this passage* → `expanded.html` → click core → `detail.html` → *Close (Esc)* → `universe.html`

2. **Universe → list → detail**
   `universe.html` → *List view* → `list.html` → unfold a branch → a leaf → `detail.html`

3. **Every screen in both themes**
   Use the **◑ Light / ◐ Dark** toggle in the top bar. The choice persists across pages.

4. **Mobile**
   Narrow the window: the detail panel becomes a bottom sheet, the nav collapses, labels thin out.

## Conventions used in these wireframes

- All passage text is bracketed placeholder text — **no source corpus text is used**.
- References are synthetic (`WORK-01 · BOOK II §3.7`), not real canonical references.
- Node types: passage (circle), concept (rotated square), work (rounded square), collection (dashed ring). Shape + label, never color alone.
- Edges: solid = structural, colored = editorial, dashed = model-derived similarity.
- Ring 3 is faint and never fetched — it only appears through re-centring.
- Both themes are independent token sets in `css/wireframe.css`.

## Signoff gate

Nothing here is approved until it is recorded in `../docs/design/UI-SIGNOFF.md`. Review comments should name the screen number and the element being accepted or changed.
