# Research and Development page (`research.html`)

Served at `https://sovereignai.llc/research` (GitHub Pages maps `/research` to `research.html`).
Styles live in `research.css`, loaded on this page only. Same CSP as every other page:
no inline scripts, no `style=""` attributes, no `<style>` blocks, no third-party hosts.

## Rules for anything placed on this page

- Final, verified data only. No interim figures, ever.
- Raw prompts and raw outputs never publish. Hashes pin the run; the sanitized suite is the runnable artifact.
- Every number must trace to a captured artifact (weights digest, runtime version or commit, flags, residency output).
- Plain professional language. Only SovereignAI and the hardware carry the story; no internal agent or team names.

## Slots to fill (search for `data-slot`)

| Slot | Where | What goes in |
|------|-------|--------------|
| `release-status` | header pill | Replace with the release date line, e.g. "Latest release: <date>". Or delete the pill. |
| `latest-meta` | 01 | Release id, publish date, suite version, hardware. Replace each `<dd class="rd-pending">Pending</dd>` with the value (drop the class). |
| `results-matrix` | 01 | Replace the single `rd-empty-row` with one `<tr>` per model x runtime, 11 cells in column order. Add `class="num"` to numeric `<td>`s so they right-align. |
| `charts` | 01 | In each `.rd-chart__frame`, replace the `<span>` with `<img src="research/<release>/<chart>.svg" alt="..." width=".." height="..">`. Self-hosted only. |
| `method` | 02 | Replace each `<span class="rd-pending">Pending</span>` with the value. Keep the note line above it. |
| `hashes` | 02 | Replace `sha256: pending` with the full hash; drop the `rd-pending` class. |
| `failures` | 03 | Replace the empty row with one row per load failure, timeout, or voided run. If none, change the empty-row text to say so. |
| `limits` | 03 | Replace the `rd-pending-block` paragraph with the known limits list. |
| `repo-link` | 04 | Swap the `<span class="cta rd-cta--pending">` for `<a class="cta" href="...">View details</a>`. |
| `archive` | 05 | Replace the empty `<li>` with entries, newest first (template below). |

Archive entry template (the `id` is the permanent deep link, e.g. `/research#r-2026-12-17`):

```html
<li id="r-YYYY-MM-DD" class="rd-archive__entry">
    <span class="rd-archive__date">YYYY-MM-DD</span>
    <h3 class="rd-archive__title"><a href="#r-YYYY-MM-DD">Release title</a></h3>
    <p class="rd-archive__desc">One line: models, runtimes, headline finding.</p>
</li>
```

## At launch

1. Delete the `<meta name="robots" content="noindex">` line (and its comment) in `research.html`.
2. Add the page to `sitemap.xml`.
3. If it goes in the home page nav: add `<a href="research">Research</a>` to `.nav-links` in `index.html`
   (and `manifesto.html`, `privacy.html`, `terms.html`, `404.html` if they should match). One line per page.
4. Bump `research.css?v=` when the stylesheet changes.

## Release log

- **2026-12-17** (first release): page populated from the final bench report. Nav link added on every page,
  `noindex` removed, page added to `sitemap.xml`. Charts are SVGs in `rd-assets/2026-12-17/`, drawn from the
  report's full matrix (no hand-typed values). The "View details" button points to the on-page `#details`
  section; swap its `href` if a public repository opens later.
- **2026-12-17** (follow-on): `#followon` section above Latest results for Qwen4-35B-A3B on Ollama 0.40.23
  with a Scout control; archive entry anchored `#r-2026-12-17-qwen4`. Reproduce it now leads with a
  "View on GitHub" button to the public benchmark repository; "View details" is the secondary button.
- **2026-12-20** (coder-seat benchmark): new dated section `#r-2026-12-20-coder-seat` at the top of `<main>`,
  above the follow-on. Four coding models measured while resident Qwen4-35B-A3B stayed loaded. Charts are the
  release's own PNGs in `rd-assets/2026-12-20/` (kept as the tap-to-enlarge targets) with 1600 px WebP copies
  shown inline. The scrubbed dataset `results-public.json` is self-hosted next to them and linked from the
  section's transparency block. The 2026-12-17 "Latest results" section is relabeled "Agent-suite results";
  its `#latest` anchor is unchanged.
- For the next release: add a new `rd-assets/<date>/` folder, replace the Latest results tables and charts,
  and add an archive entry above the previous one. Keep earlier releases reachable by their `#r-<date>` anchor.
