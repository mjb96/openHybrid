# W2 — Everyday feedback and recovery clarity

Synthetic athlete only. Before captures were rendered from merged W1 (`b5be142`);
after captures come from the W2 branch. All screenshots use a pinned
`2026-11-19` clock at Australia/Sydney.

| Scenario | Before | After |
| --- | --- | --- |
| Recovery Stats hero with one wellness signal | **Primed** with “Readiness signals are positive” while the ring says **Limited signal** and the meta says “low confidence · 1 signal” | **Limited signal** with “Only Wellness check-in so far — one signal is not enough for a firm verdict”; the ring and meta agree |
| Sleep after one self-reported check-in | “Sleep trend · 28 days”, “7.5 h 28-day avg”, body “Log sleep data to see trends.” | “Self-reported sleep · 28 days”, “7.5 h · 1 reading”, “7.5 h from one self-reported check-in. One reading is a data point, not a trend…” |
| Sleep with no readings | “Sleep trend · 28 days”, body “Log sleep data to see trends.” | “No self-reported sleep yet.” with the check-in path and the separate Health Connect source |
| Sleep with three readings | chart, no source distinction | chart plus “Self-reported check-ins. Device sleep from Health Connect is kept separate.” |
| Weigh-in save | sheet closes with no success message | “Weight logged · 80.5 kg · 19 Nov” after persistence succeeds |

Measured geometry (`geometry.json`):

| State | Width / text | Height | Horizontal overflow |
| --- | --- | --- | --- |
| Hero before, 390 Light | 390 / 100% | 397.8 px | 0 |
| Hero after, 390 Light | 390 / 100% | 413.5 px | 0 |
| Hero after, 320 Light | 320 / 200% | 854.8 px | 0 |
| One-reading sleep before | 390 / 100% | 112 px | 0 |
| One-reading sleep after | 390 / 100% | 156.8 px | 0 |
| One-reading sleep after | 320 / 200% | 452.4 px | 0 |
| No-reading sleep after | 320 / 200% | 344.3 px | 0 |

The hero grows by 15.7 px at 390 because it now explains the evidence; the old
copy was shorter but contradicted the confidence shown directly below it. The
200% sleep panel wraps its value under the source label instead of squeezing
the label into four narrow lines.

## Files

- `before/hero-390-light.png`, `after/hero-390-light.png`
- `before/sleep-one-390-light.png`, `after/sleep-one-390-light.png`
- `before/sleep-none-390-light.png`, `after/sleep-none-390-light.png`
- `before/weighin-toast-390-light.png`, `after/weighin-toast-390-light.png`
- Dark and 320/200 variants are included under each folder; `geometry.json`
  records the measured state for every capture.

## Light-mode legacy cascade

The existing `html[data-theme="light"] #analytics-recovery p` rule paints every
paragraph inside Recovery with an important low-contrast grey (3.35:1). W2
overrides it only for its own paragraphs, rather than changing the analytics
cascade:

| W2 text | Rendered token | Measured contrast |
| --- | --- | --- |
| Hero why / confidence / advice | `--text-2` | **5.98:1** |
| Sleep state heading | `--text-primary` | **15.48:1** |
| Sleep explanation / source note | `--text-2` | **5.98:1** |

`c2-observation-browser-check` reads the computed colours after the real
cascade and measures those contrast values against each card background, so the
legacy `!important` rule cannot silently regress the W2 copy.

## Contracts

`c2-observation-browser-check` now exercises:

- the shared readiness status/confidence on a one-signal hero (and asserts
  “Primed” is absent);
- zero, one and three self-reported sleep readings, including the source
  distinction and the absence of “Log sleep data to see trends” after a save;
- success toasts for a new and edited weigh-in, with the recorded value, unit
  and date, plus an imperial round trip;
- no success message on a failed weigh-in save.

No scoring, thresholds, schema, storage or navigation changed.
