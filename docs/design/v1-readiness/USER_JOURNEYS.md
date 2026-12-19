# User journeys A–G — real synthetic runs

*Evidence: [`evidence/user-journeys.json`](evidence/user-journeys.json),
captures under [`docs/screenshots/v1-readiness/journeys/`](../../screenshots/v1-readiness/journeys/),
reproduction script [`tools/journey-audit.mjs`](tools/journey-audit.mjs) with
fixtures in [`tools/review-fixtures.mjs`](tools/review-fixtures.mjs).*

## Method

- Baseline: merged `main` `d58d3463` (`0.21.0`), served from the locally staged
  allowlisted production root (`scripts/stage-web-root.mjs`) with external
  network blocked.
- Real Chromium `159.0.8154.6` (Playwright headless), viewport **390×844**,
  timezone Australia/Sydney, pinned deterministic clock per profile. Only
  fictional synthetic athlete data from `tests/user_profiles.test.js` concepts
  and `review-fixtures.mjs`; no owner health data, credentials, routes, photos
  or real FIT files.
- Each profile seeds a disposable isolated browser context, opens the app,
  navigates the real UI, asserts visible text/state, checks console/page errors
  and horizontal overflow, and saves real screenshots.
- **Result: 57/57 checks passed, 0 failed, 1 product finding
  (`V1-FIRST-WEEK-ESCALATION`), 22 screenshots.**
- Measurements are single-run wall-clock values on the local staged server;
  they show relative shape only and are not device benchmarks. Scroll and
  keyboard traversal were not instrumented in this journey script; existing
  browser checks cover keyboard/Back/44 px/touch-target contracts, and this
  review inspected visual states separately (see [VISUAL_AUDIT.md](VISUAL_AUDIT.md)).

## Summary table

| Profile | Scenario | Checks | App ready | Progress open | Outcome |
| --- | --- | --- | --- | --- | --- |
| A | Consistent strength trainee, 12 weeks steady progress | 7/7 | 636 ms | 742 ms (1 tap) | Planned Full Body A Week 12/12; Progress renders; no false escalation. |
| B | Hybrid trainee, strength + running; primary active-workout journey | 16/16 | 548 ms (cockpit ready 461 ms) | 656 ms | **3 taps to first completed set** (Start → Use suggestion → tick); rest timer active; Finish review; saved receipt; one History row; same-date run distinct; hybrid Progress bands; 0 overflow. |
| C | Rapid load spike (4 modest weeks + 4 heavy sessions) | 6/6 | 483 ms | 679 ms | Home surfaces escalation with evidence: "Training load spiking" + "Deep fatigue (low freshness)" and acknowledgement. |
| D | Sparse recovery data (load + 2 sleep readings) | 9/9 | 512 ms | 687 ms | "Developing read", moderate confidence · 2 signals; **does not claim "Primed"**; explains why. |
| E | Returning after a 25-day gap | 6/6 | 504 ms | 687 ms | Ease-back guidance with exact gap ("Last strength workout in this plan was 25 days ago"); no false spike/peak comparison; history preserved. |
| F | Beginner, one completed first-week session (4 working sets) | 6/6 | 511 ms | 658 ms | History shows exactly the one real session; first record labelled baseline not PR; **finding: false overtraining escalation + readiness 15/100 after one session**. |
| G | Missed programme week (planned but unlogged Wed/Fri; partially logged sets) | 7/7 | 457 ms | 671 ms | Home counts only 3 logged sessions / 5 working sets; week rail "2 of 4 finished"; History shows only real logged sessions; planned unlogged days absent; Progress renders. |

## Profile detail

### A — Consistent strength trainee (12 weeks)

- Today opens planned **Full Body A**, card names **Week 12 of 12**; planned
  recovery/rest day for the selected date does not create fake work.
- No overtraining warning on stable 12-week history.
- Progress hub renders pulse/readiness/exercises/muscles/body/reviews/balance/
  fasting bands with 0 horizontal overflow.
- Captures: [`journeys/a/home-390-dark.png`](../../screenshots/v1-readiness/journeys/a/home-390-dark.png),
  [`journeys/a/progress-390-dark.png`](../../screenshots/v1-readiness/journeys/a/progress-390-dark.png).
- Note: the raw assertion detail string for "no overtraining warning" contains
  the DOM text of a hidden/acknowledged template; the pass is because the
  escalation is not shown as an active warning in this profile's state.

### B — Hybrid trainee / primary active-workout flow

- Home planned **Upper Strength**, Week 5 of 8.
- Start opens the active cockpit in **1 tap** and the cockpit is ready in
  **461 ms**.
- Suggested next set is explicit: **82.5 kg × 5** ("You reached 5 reps on all 4
  sets at 80 kg on 23 Nov. Use 82.5 kg") with a **Use 82.5 kg** action.
- **Taps to first completed set: 3** — Home Start (1) → Use suggestion (1) →
  tick (1).
- Ticking persists one completed set and updates progress (`1/4`, header
  `413 kg Volume 1/10 Sets 00:00 Time Finish`) and starts the rest timer.
- Finish review separates **Finish Workout** and **Keep Training** (and an
  explicit Discard confirmation path); saving persists `finished`.
- Saved receipt shows the performed workout, one set, and a progression note.
  **Observation:** the receipt compares this partial one-set session against
  the prior full 10-set session (`-3640 kg volume (-89.8%) · -9 sets`), which is
  arithmetically correct but can read as regression without partial-session
  context (see [VISUAL_AUDIT.md](VISUAL_AUDIT.md)).
- History adds exactly **one** row for the saved Today workout, named Upper
  Strength. The same-date running row stays a distinct History row from the
  earlier same-date strength session (no merge/false single record).
- Hybrid Progress keeps both strength and endurance bands; 0 overflow.
- Captures (7): home before, active start, logged/rest, finish review, saved
  receipt, History after save, hybrid Progress under
  [`journeys/b/`](../../screenshots/v1-readiness/journeys/b/).
- Visual note from `active-workout-logged-rest-390-dark.png`: after the page
  scrolls to the logged set, the sticky stats header overlaps/lets the
  exercise-card heading peek behind it (see visual finding).

### C — Rapid load spike

- Four modest weeks followed by four heavy sessions reproduce a genuine load
  spike: Home surfaces **"🚨 Overtraining risk — back off"**.
- Expanded escalation names evidence: **"Training load spiking"** and **"Deep
  fatigue (low freshness)"**, explains reducing volume/keeping intensity easy,
  offers an explicit **"I understand"** acknowledgement, and states it is not a
  medical diagnosis.
- Progress retains the readiness band alongside the load state.
- This is the intended contrast with profile F: the escalation can be valuable
  when a real baseline exists, so the fix for F must suppress only the
  insufficient-history case, not disable the feature.
- Captures: [`home-escalation`](../../screenshots/v1-readiness/journeys/c/home-escalation-390-dark.png),
  [`home-escalation-expanded`](../../screenshots/v1-readiness/journeys/c/home-escalation-expanded-390-dark.png),
  [`progress-spike`](../../screenshots/v1-readiness/journeys/c/progress-spike-390-dark.png).

### D — Sparse recovery data

- Sparse sleep + load history alone raises no high-risk escalation.
- Home/Progress/Recovery consistently say **"Developing read"**; Recovery adds
  **"moderate confidence · 2 signals"** and explains it is still developing
  from two signals, with limiting signal "Latest sleep is limiting".
- Recovery hero never says **"Primed"** while confidence is limited, and the
  single readiness score/signal count agrees across Home, Progress and
  Recovery (existing one-owner contract confirmed in the running app).
- 0 overflow; captures in [`journeys/d/`](../../screenshots/v1-readiness/journeys/d/).

### E — Returning after a 25-day gap

- Home shows ease-back guidance naming the exact gap: **"Last strength workout
  in this plan was 25 days ago."**
- No false overtraining spike and no invented comparison against an old peak in
  the current period; historical weeks remain in Progress.
- Captures: [`journeys/e/home-returning-390-dark.png`](../../screenshots/v1-readiness/journeys/e/home-returning-390-dark.png),
  [`journeys/e/progress-returning-390-dark.png`](../../screenshots/v1-readiness/journeys/e/progress-returning-390-dark.png).

### F — Beginner, first training week — finding

- One normal completed session (Upper Strength, 4 working sets, Mon 23 Nov)
  exists; History contains exactly that real session and no fabricated rows.
- Home honestly reflects **"1 of 4 finished"** and counts the session's working
  sets; the first-ever strength record is labelled **baseline**, not a PR.
- **Finding `V1-FIRST-WEEK-ESCALATION` (P1):** after this single normal 4-set
  session in week 1, recomputed `loadMetrics` produce an acute:chronic ratio
  above 1.5 with no chronic baseline, so Home displays **"🚨 Overtraining risk —
  back off"** and readiness drops to **15/100**. A beginner opening the app
  after their first workout is told they are overtraining; this is a
  trust/health-messaging defect in the risk model's cold-start handling.
- Screenshot: [`journeys/f/home-first-week-390-dark.png`](../../screenshots/v1-readiness/journeys/f/home-first-week-390-dark.png)
  (plus History and Progress in the same folder).
- Recommended direction (not implemented here): require a minimum training
  history/chronic-load floor before ACWR/risk escalation can fire, and show an
  honest "building your baseline" readiness state for the first 2–4 weeks;
  preserve profile C's genuine spike escalation with regression tests for both.

### G — Missed programme week

- Planned but unlogged Wednesday/Friday sessions do **not** become History
  activity or completed work; partial sets are not inflated to full work.
- Home counts only **3 logged sessions · 5 working sets**; week rail shows
  **"2 of 4 finished"**; a manually added Saturday session remains visible.
- History shows the three real current-week rows (Push, Pull, Rest/manual
  Saturday) and no fabricated rows for missed days.
- Progress renders after a partially missed week with 0 overflow.
- Captures in [`journeys/g/`](../../screenshots/v1-readiness/journeys/g/).

## Frictions and follow-ups from journeys

| Observation | Evidence | Follow-up |
| --- | --- | --- |
| First-week overtraining/readiness escalation | Profile F | **P1** fix in [FINDINGS.md](FINDINGS.md) `V1-FIRST-WEEK-ESCALATION` |
| Receipt compares partial session with full prior session (-89.8%) | Profile B saved receipt | **P2** copy/basis clarification |
| Sticky stats header overlap/bleed after scroll | Profile B logged/rest capture | **P2** visual polish; test scroll positions |
| 3 taps to first logged set | Profile B measurements | Comparable to mainstream loggers; keep as regression baseline |
| Positive: one History row per saved workout, same-date run distinct; D/E/G honesty | Profiles B/D/E/G | Keep as release regression checks |

## Reproduction

```sh
node docs/design/v1-readiness/tools/journey-audit.mjs
```

The script regenerates `evidence/user-journeys.json` and the 22 journey PNGs
from synthetic fixtures only. It exits non-zero on any failed assertion or
page error.
