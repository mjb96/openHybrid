# Performance and scale benchmarks

*Baseline `d58d3463` (`0.21.0`). Evidence:
[`evidence/performance.json`](evidence/performance.json), fixtures
[`tools/performance-fixtures.mjs`](tools/performance-fixtures.mjs), runner
[`tools/performance-audit.mjs`](tools/performance-audit.mjs).*

## Conditions and method

| Condition | Value |
| --- | --- |
| Machine | Apple M1 (`arm64`), 8 logical CPUs, 8,589,934,592 bytes (8 GB) RAM, macOS Darwin 24.6.0 |
| Runtime | Node `v22.23.5`; Chromium `159.0.8154.6` headless (Playwright) |
| Origin | Local Node HTTP server on `127.0.0.1` serving `scripts/stage-web-root.mjs` allowlist |
| Network | External network blocked by browser-check route guard (`createBrowserContext`) |
| Viewport / DPR | 390×844, device scale factor 1 |
| Timezone / clock | Australia/Sydney; pinned `2026-11-29T22:00:00.000Z`; reduced motion |
| Cold-load method | Fresh isolated browser context per trial; localStorage seeded on same-origin `/__seed` page before navigating to app; time from navigation start until Home Today card and app API are ready |
| Trials | **Median of 3 trials** where applicable; wall-clock timings are machine-specific and comparable only on the same machine/conditions |
| Backup method | Settings → Data & backup real export download; restore via merge into a fresh 4-week recipient state |
| LIMITATIONS | Headless desktop Chromium, local network, synthetic data. No physical Android/mobile benchmark and no real Garmin FIT files: **mobile/device performance remains NOT RUN/unknown**. |

## Datasets

| Dataset | Years / weeks | Strength sets | FIT activities | Stream samples | Dataset JSON size | Stored appState chars after boot |
| --- | --- | --- | --- | --- | --- | --- |
| `small-4w` | 5 weeks (~0.08 y) | 116 | 0 | 0 | 0.02 MB (19,973 chars) | 23,755 |
| `5y-strength` | 5 years / 260 weeks | 20,720 | 0 | 0 | 1.30 MB (1,361,321 chars) | 1,364,804 |
| `10y-strength` | 10 years / 520 weeks | 41,520 | 0 | 0 | 2.60 MB (2,727,601 chars) | 2,731,095 |
| `10y-500fit` | 10 years / 1,020 weeks (strength + 500 FIT archived weeks) | 41,520 | 500 | 180,500 | 4.55 MB (4,766,060 chars) | **4,769,554** |

## Measured medians

| Metric (median of 3) | `small-4w` | `5y-strength` | `10y-strength` | `10y-500fit` |
| --- | --- | --- | --- | --- |
| Cold boot to ready Home | 511 ms | 922 ms | 1,324 ms | **1,357 ms** |
| Progress hub open | 148 ms | 319 ms | 475 ms | **515 ms** |
| Progress All range switch | 47 ms | 268 ms | 475 ms | 506 ms |
| History open | 37 ms | 184 ms | 308 ms | **430 ms** |
| History rows rendered | 20 | 1,036 | 2,076 | **2,576** |
| History DOM nodes | 2,936 | 16,119 | 29,671 | **36,172** |
| Activity detail open | 36 ms | 242 ms | 431 ms | 464 ms |
| First Contentful Paint | 108 ms | 96 ms | 108 ms | 96 ms |
| Home DOM nodes | 1,593 | 1,585 | 1,585 | 1,585 |
| Progress bands rendered | 9 | 9 | 9 | 9 |
| JS heap used | 22.9 MB | 44.1 MB | 44.1 MB | **91.2 MB** |

Observations:

- Ten years of pure strength history boots in ~1.3 s on this M1 desktop and
  remains responsive (History 308 ms, detail 431 ms). Most growth comes from
  long-history analytics/model work rather than rendering the current session.
- Adding 500 FIT recordings changes state size to ~4.54 MB and roughly doubles
  heap use to **91.2 MB** (streams are in IndexedDB; summaries/archived weeks
  still contribute state/localStorage cost). History renders all **2,576** rows
  as ~36k DOM nodes and opens in 430 ms — acceptable here, but a scaling risk
  on lower-end mobile WebView; consider windowing only if a release/mobile
  budget fails.
- `10y-500fit` stored chars (4,769,554) are near Chromium's roughly 5M-char
  localStorage quota → **P1 `V1-QUOTA-ROLLBACK`** (see
  [DATA_INTEGRITY.md](DATA_INTEGRITY.md)).

## Backup/restore at scale

| Dataset | Export time | Backup bytes / size | Envelope | Restore result |
| --- | --- | --- | --- | --- |
| `small-4w` | 48 ms | 55,812 B / 0.05 MB | v4, schema 21, 0 streams, 5 weeks | **Accepted** — preview 113 ms, restore 120 ms; no change (already present) |
| `5y-strength` | 72 ms | 4,065,003 B / 3.88 MB | v4, 0 streams, 260 weeks | **Accepted** — preview 115 ms, restore 132 ms; 510 records added, 68 already present |
| `10y-strength` | 81 ms | 8,132,174 B / 7.76 MB | v4, 0 streams, 520 weeks | **Accepted** — preview 117 ms, restore 148 ms; 1,030 added, 68 present |
| `10y-500fit` | **1,516 ms** | **125,258,142 B / 119.46 MB** | v4, **500 streams, 180,500 samples**, 1,020 weeks | **REFUSED in 16 ms** — *"THAT BACKUP IS 119.5 MB — OVER THE 60 MB IMPORT LIMIT. GPS ROUTES ARE USUALLY THE BULK OF IT."* No preview. |

**P0 finding `V1-BACKUP-RESTORE`:** the app exports a complete backup it cannot
itself import. This is both a performance/UX issue (119.5 MB download and
refusal) and a data-safety blocker for `v1.0.0`. Performance alone looks good
(1.5 s export), so the fix is policy/transport — streamed/chunked import, split
archive or explicit stream-exclusion mode with truthful coverage metadata — plus
an export→restore round-trip benchmark at this scale.

## FIT parsing throughput

- 40 synthetic FIT binaries (alternating running and F45 fixtures) parsed and
  built into the engine view in **119 ms total**, **average 3.0 ms/file**
  (min 0.9 ms, max 13 ms).
- Scope: Node runtime, warm process, parse + engine build only — no IndexedDB
  write or render. End-to-end import with 356-sample streams and UI preview was
  exercised in browser checks and production verification (functional, not
  timing-benchmarked). Real Garmin files may contain different message mixes,
  gaps and sizes; real-FIT performance remains unverified.

## Proposed performance acceptance for `v1.0.0` (owner approval needed)

1. Same-machine regression on `10y-500fit`: cold boot ≤ 2,000 ms, Progress
   open ≤ 800 ms, History open ≤ 600 ms, detail ≤ 600 ms; no heap crash or
   quota rejection during normal logging; History DOM/windowing only if mobile
   measurements show a problem.
2. Complete backup export→restore round-trip must succeed for a supported
   dataset at `10y-500fit` scale (or the UI must clearly cap/split with
   verified restore of each part) and never present an unrestorable file as a
   complete backup.
3. Record physical Android (and representative low-end device) cold launch,
   offline launch, 10-year dataset open, History scroll and backup/restore
   timings before `v1.0.0`; desktop headless numbers cannot substitute.
4. Keep streams in IndexedDB and avoid regressing FIT import parse/build
   throughput or appState size; include the 40-FIT parse fixture in regression
   evidence.
