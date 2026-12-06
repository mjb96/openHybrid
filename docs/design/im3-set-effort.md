# IM3 — Set effort from recorded ratings

**Status** MERGED — AUTOMATED VERIFIED · **Merged** main `d63c680` · **Base** `87b9167` · **Date** 6 December 2026 (Sydney)

**Owner** OpenCode · **Reviewer** Codex and product owner · **Roadmap** §17.4, §26.9

## Objective and scope

When reviewing my lifts, I want to know how close to failure I usually trained and how much of the record I can use to answer that. The exercised path was Progress → Main exercises → weekly Strength Overview → Stats → scroll past the load dashboard and Volume Guide → Training mix. The inherited 30-day effort window sat under a separate calendar week stepper. The existing chart disclosed eight unrated sets, but its labels left half steps unexplained.

Keep the queued proposal’s effort distribution, recorded versus estimated basis, and time trend. Lead with **rating coverage**, then the share at 3 or fewer reps left. Average RIR is a secondary calculation in the method disclosure. The existing Stats screen keeps its rep distribution and links to the same Set effort detail. Session RPE belongs to existing session/load analysis. No comparison to a recommended effort threshold, plan edits, exercise recommendations, fatigue score or new top-level Progress band. Park exercise timing and `set.ts` for a separate design and data decision. Time between ticks also includes rest, interaction and interruptions.

## Before and after

| Today | Proposed |
| --- | --- |
| Distribution deep in Strength Stats under a separate calendar control. | One tap from Main exercises to the same selected Progress period. |
| Rated percentages have an unrated footnote. | Coverage is the first number, with provenance and missing sets explained. |
| RIR labels imply whole values and leave 1.5 and 3.5 ambiguous. | Inclusive, exhaustive labels for half steps. Sparse periods have specific copy and real counts. |

[Visual board](../mockups/studio-design-review.html#effort) · [Light and Studio dark captures](../screenshots/design-review-2026-12-05/README.md)

```text
[‹ Progress]                             existing Back / origin
Set effort                                h1
6 Nov – 5 Dec                             inherited span, no second range bar
How close did you train to failure?        supporting
88 of 96                                 tabular hero
working sets rated                        denominator
93% at 3 or fewer reps left                rated sets only
────────────────────────────────────────
Reps left at the end of a set              h2
0 to 1                              6  6.8%  bars and independent values
Over 1 to 3                        76 86.4%
Over 3                              6  6.8%
────────────────────────────────────────
Effort over time                           h2, only when enough periods qualify
[100% scale and neutral dated marks]
[Show data]                                date, rated, total, share
[How this is calculated]                   conversion, unrated, failure, average
```

The board’s values are illustrative. For the counts above the headline is 82/88 → 93%.

## Layout and exact UI copy

- Put one 44 px divider row **Set effort** below the existing Main exercises evidence and adjacent to its secondary links, inside the existing band. Subline **How close you trained to failure**. Its chevron opens a pushed Progress detail. On Strength Stats title the remaining section **Rep ranges**, retaining the rep chart, range and its supported goal copy. End that section with the same **Set effort** row. Preserve both origins and return position/focus. Register the new route and action through existing registries. The row follows Main exercises visibility on the hub, including the existing Endurance focus collapse. Strength Stats and deep-link availability follow the existing strength navigation model. No independent Customize toggle.
- Reuse `.view-container`, existing Back/header/range breadcrumb pattern, `.pg-band__sub`, `.pg-band__value` and `.pg-state`. Use 16 px page gutters, 20 px between blocks and 1 px `--divider`. Page h1 `2rem/1.1/800`, h2 `1.05rem/1.3/750`, supporting copy `.8125rem/1.4`. Hero `2rem/1.08/800` tabular **{R} of {T}**, label **working sets rated** (singular **working set rated** for T=1). Below it use **{P}% at 3 or fewer reps left** at `1rem/700`, then **Of rated working sets** in `--text-2`. Only show this percentage at R≥3. Label row **{N} working set(s) without a rating** when missing.
- Use h2 **Reps left at the end of a set**. Render three ordered divider rows with exact labels **0 to 1**, **Over 1 to 3**, **Over 3**. Put count and allocated percentage together at right on default widths, aligned to the number column. Each row min 44 px with a single 4 px bar, using `--accent` over `--surface-3`. Numeric text carries the comparison. At 200%, wrap values beneath the label and stretch the bar. Use no chart or percentage where R<3.
- The trend block is **Effort over time**, supporting **Share of rated sets with 3 or fewer reps left**. On 30D and 3M show calendar weeks; on 1Y show months; on All show calendar years if the span touches more than 24 months, otherwise months. Use the existing chart primitives and `--accent` marks on a neutral 0%, 50%, 100% scale. Cut line segments at undrawn buckets. Date axis labels at first, middle and last (unique values only), clipped bucket dates in the text table and **Partial period** if the range clips the calendar bucket. No marker for <3 rated sets in a bucket. Keep **Show data** disclosure directly below with columns **Period**, **Rated / logged**, **3 or fewer reps left**. Use the same readout and **Too few ratings** for ineligible buckets. Even when the trend is unavailable, show the disclosure if there are bucket data, with explanation **Rate sets in two different periods to see a trend.**
- **How this is calculated** is a native or existing managed disclosure, closed by default. In order: **Reps in reserve (RIR) is how many more reps you think you could have done.**; **{D} recorded as RIR · {C} estimated from set RPE**; if applicable, **{F} marked as failure without a rating. These are counted as unrated.**; **Warm-ups and unrated sets are excluded from the effort percentages.**; exact average label **Average reps left: {A}** or **Average reps left: at least {A}**. Omit average below 3 rated sets. Say **The logger saves 4+ as 4, so the average can be higher.** if an included reading is capped.
- With no eligible sets say **No working sets logged in this period.** With no ratings say **No set effort recorded** and **In a workout, tap a set number to record reps in reserve.** With 1–2 ratings, show the coverage hero and **Record effort on at least 3 sets to see the split.** For a real load only, use `.pg-state--loading`. On problem say **Couldn’t calculate set effort.** and show **Try again** through the same state builder. Do not expose raw exception text. Renders locally offline without a network retry. Use the standard Back control, logical headings, no focusable chart marks, and semantic table or reflowable definition list for chart evidence. Announce a completed retry once, no focus theft.

## Component and token reuse

| Existing component | Studio tokens to reuse |
| --- | --- |
| Progress `#view-analytics`, `.an-topline`, `.subview-back-btn`, `#analyticsRangeChip` and `.pg-band__action` | Existing navigation classes, `--bg`, `--text`, `--text-2`, `--accent-text`, `--focus-ring`, `--touch-target`. Keep the inherited range chip and avoid repeating its date. |
| `.pg-band__value`, `.pg-band__sub`, `rankedRows()` from `band-kit.js` (static rows, no action) | Apply the specified order and alignment through scoped styles. Use `--accent` for the filled bar, `--surface-3` for its track, `--divider`, `--space-1`, `--space-2`, `--space-4` and `--space-5` for spacing. |
| `dataTableDisclosure()` and `stateBlock()` from `band-kit.js` | Use the existing `.pg-data` disclosure, `.pg-state` treatments and numeric focus/contrast conventions. Reuse the `siteTrendHTML()` SVG axis and label pattern in `charts.js` for the fixed percentage chart, with the specified gaps and `--accent` series. Keep the measurement renderer and session RPE chart semantics intact. |

Use the shared [Studio system](../../DESIGN_SYSTEM.md) and [tokens](../../css/tokens.css).

## Data, source and boundaries

- Extend `js/analytics/intensity-mix.js` with the one effort collector fed by `indexSlotsByDate`, `inRange`, `isValidWorkingSet` and `effortForSet`. Share the set walk for rep and effort where consumers request both. Keep existing rep output and existing legitimate dated archived/one-off/imported slots and active ticked sets. Holds and carries with explicit per-set ratings remain eligible for effort per existing A4, without adding repetitions to rep mix. No session RPE fallback. Use real local dates and calendar week start setting. Never add a parallel date index or a private calculation in the view.
- Coverage T includes all eligible logged working sets. R is valid explicitly rated sets including RPE conversions. Direct finite RIR ≥0 and ≤10 wins if present. RPE-only finite 0–10 yields `effortForSet` conversion. If an explicitly present direct rating is out of domain, count the set as unrated rather than falling back to an alternative that might contradict it. Preserve fractional import values and normalize invalid/malformed/boolean inputs as missing within the analytics reader. Defer any shared effort normalization changes outside this scope. Failure-only contributes to T and F, never R. A real explicit rating of zero joins the first bucket.
- Classify ≤1, >1 and ≤3, >3. Counts sum to R. Use existing `allocatePercentages` for display shares (one decimal by largest remainder). Pin **one decimal maximum** and strip trailing zero across rows. Headline/trend use direct `round(100 × count(≤3) / R)`, independent of apportioned display rounding. Mean A is the unrounded sum of rated RIR divided by R, displayed to one decimal. Treat stored explicit RIR exactly 4 as a possible 4+ cap even when provenance is unavailable. Use a lower-bound label whenever it occurs, round that bound downward to one decimal and preserve exact imported readings above 4 where supported. **Estimated from set RPE** describes conversion of a logged value. Neither estimate nor subset is a statement about the unlogged sets.
- Reuse `js/analytics/views/view-strength.js`, `js/analytics/views/view-exercises.js`, add `js/analytics/views/view-set-effort.js`, use `css/progress.css`, `js/analytics/progress-sections.js`, `js/analytics/navigation.js`, `js/analytics.js`, `js/navigation/destinations.js` and the needed overlay-free host in `index.html`. Existing navigation origin object carries the selected range; convert it through `resolveRange` once. Keep the Strength week stepper irrelevant to this detail, even from Stats. Use the existing band child entry with `toggle:false`. Register any real route/action and observe it in the navigation checks. Use existing grouping/date primitives or extract a pure reusable calendar helper if necessary. No migration or new persistence.

| Criterion | Given / when / then | Evidence required |
| --- | --- | --- |
| AC1 | From Main exercises on 30D/3M/1Y/All, reach Set effort in one action. From Strength Stats on a different selected week, reach the same Progress period. Return preserves origin tab, range, scroll and focus. No second effort chart remains in Stats. | `scripts/progress-hub-browser-check.mjs`, `scripts/all-lifts-browser-check.mjs`, `tests/progress_registry_guard.test.js`, destination tests. |
| AC2 | Mixed RIR (0, 1.5, 3, 3.5, 4+), RPE-only, failure-only, unrated, warm-up, malformed and holds/carries. Exact denominators, split, mean bound and source counts agree. An archived and active session on one date both count once. | Extend `tests/intensity_mix.test.js` and `tests/effort_scale.test.js` only if shared behaviour changes. Freeze date/timezone and assert inclusive window edges, Sun/Mon start and partial buckets. |
| AC3 | Verify no data, all unrated, one/two rated, fully rated and partially rated. No bogus zero, trend or fallback. With sparse weeks line segments stop at gaps. With a forced error retry recovers and Back works. | Real Progress action, text/table assertions and screenshots, including example in the wireframe and a different fixture. |
| AC4 | At 320/390/412, 320/390 at 200%, both Studio themes and alternate dark palettes for chart contrast, the main numbers and data table remain readable. Open/close disclosures with keyboard and Back with focus restoration. | Screenshots and geometry check, contrast audit, route probe and no unintended state writes. |

Apply the shared implementation gate in the [review index](studio-athlete-review.md#implementation-gate).

## Implementation evidence

Before/after captures at 320/390/412 in Light and Studio dark, with 200% text,
empty ratings and the retained Stats/Main exercises entry points, are in
[docs/screenshots/im3-set-effort](../screenshots/im3-set-effort/README.md).
The real-browser contract is `scripts/progress-hub-browser-check.mjs`.
