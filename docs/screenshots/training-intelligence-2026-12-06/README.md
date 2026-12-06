# Training intelligence visual evidence

6 December 2026, Australia/Sydney. Current app screenshots are actual Chromium renders at `b72f132`, Light 390 × 844 and Studio dark 320 × 844. Proposal screenshots render the [annotated standalone board](../../mockups/training-intelligence.html) with repository Studio tokens. The mockups are UI prototypes with separate example values. Their actions have no app storage or programme connection.

## Comparisons

| Proposed slice | Actual Light and Studio dark | Proposed Light and Studio dark |
| --- | --- | --- |
| TI1 Next target | [Cockpit Light](beginner-active-light.png) · [Dark](beginner-active-dark.png) · [Receipt Light](beginner-receipt-light.png) · [Dark](beginner-receipt-dark.png) | [Light](ti1-proposal-light-390-100.png) · [Dark](ti1-proposal-dark-320-100.png) |
| TI2 Coaching action | [Current Week focus Light](missed-weekAfter-light.png) · [Dark](missed-weekAfter-dark.png) · [Set effort Light](close-to-failure-effort-light.png) · [Dark](close-to-failure-effort-dark.png) | [Light](ti2-proposal-light-390-100.png) · [Dark](ti2-proposal-dark-320-100.png) |
| TI3 Programme review | [Block Light](missed-block-light.png) · [Dark](missed-block-dark.png) · [Month Light](missed-month-light.png) · [Dark](missed-month-dark.png) | [Light](ti3-proposal-light-390-100.png) · [Dark](ti3-proposal-dark-320-100.png) |
| TI4 Lighter week | [Current recommendation Light](plateau-block-light.png) · [Dark](plateau-block-dark.png) | [Light](ti4-proposal-light-390-100.png) · [Dark](ti4-proposal-dark-320-100.png) |
| TI5 Bodyweight with strength | [Weight loss Light](losing-body-light.png) · [Dark](losing-body-dark.png) · [Weight gain Light](gaining-body-light.png) · [Dark](gaining-body-dark.png) | [Light](ti5-proposal-light-390-100.png) · [Dark](ti5-proposal-dark-320-100.png) |

## Additional journey evidence

| Scenario and surface | Light and Studio dark |
| --- | --- |
| Beginner, pre-start and Finish | [Prepare Light](beginner-prepare-light.png) · [Dark](beginner-prepare-dark.png) · [Finish Light](beginner-finish-light.png) · [Dark](beginner-finish-dark.png) |
| Missed workouts, Plans | [Light](missed-plans-light.png) · [Dark](missed-plans-dark.png) |
| Sparse history, Set effort | [Light](sparse-effort-light.png) · [Dark](sparse-effort-dark.png) |
| Returning, active workout | [Light](returning-active-light.png) · [Dark](returning-active-dark.png) |
| Hybrid, Home through Plans, Progress and Reviews | [Home Light](hybrid-home-light.png) · [Dark](hybrid-home-dark.png) · [Plan day Light](hybrid-plan-detail-light.png) · [Dark](hybrid-plan-detail-dark.png) · [Progress Light](hybrid-progress-light.png) · [Dark](hybrid-progress-dark.png) · [Muscle volume Light](hybrid-volume-light.png) · [Dark](hybrid-volume-dark.png) · [Week Light](hybrid-weekAfter-light.png) · [Dark](hybrid-weekAfter-dark.png) |

## Fixture recipe and verification

Start with `scripts/lib/synthetic-athlete.mjs`, use new Playwright contexts with loopback-only HTTP requests, pin Sydney Monday 30 November 2026, 20:00 AEDT, and vary fictional storage before first navigation. Set Light and Studio dark with the existing Midnight palette. Current programme is week 5, with earlier strength scheduled Monday/Tuesday/Thursday. The original fixture is the hybrid profile. For other scenarios disable Running and remove its records and Thu/Sat run prescriptions. Always use a disposable browser profile.

| Fixture | Variations from the repository’s fictional athlete |
| --- | --- |
| Beginner | Bench 60, 62.5, 65 and 67.5 kg, all at 5 reps with RPE 7. Log the next first working set at 70 kg × 5. |
| Plateau | Last four weeks bench 80 kg × [5,4,4,4], squat 100 kg × [5,4,4,4], RPE 7, with `tr` still 5. |
| Losing | Bench 80 kg × 5 throughout, RPE 7. Ten weigh-ins from 12 to 30 Nov every two days at 82.00 kg with −0.12 kg per step. |
| Gaining | Bench 72.5 to 80 kg × 5, RPE 7. Same ten weigh-in dates with +0.12 kg per step and a gain rate goal. |
| Near failure | Bench 77.5, 77.5, 80 and 80 kg, squat 100 kg throughout, at 5 reps, RPE 9.5. |
| Sparse | One 80 kg × 5 bench set on 23 Nov, no rating or target stamp, plus one 82.4 kg weigh-in on 27 Nov. |
| Missed | Remove five scheduled strength sessions, week 2 Tue/Thu, week 3 Mon, week 4 Tue/Thu. Workout records absent on those dates, schedule intact. |
| Returning | Remove strength activities from programme weeks 2–4, last bench 2 Nov. |
| Hybrid | Keep the original four weeks of separate strength and run activities. Set bench to five reps with RPE 7 for consistent comparison. |

Across the 18 scenario/theme runs, the walkthrough opened Home, Plans, Progress, Week and Month, real Train preview, active workout, Finish review and saved receipt. On the workout path it filled two set values, ticked the first bench set and saved the partial workout with the existing Finish button. The missing and hybrid scenarios revisited Week after saving. Additional captures read Set effort, Muscle load and Weight trend where relevant. Current-surface screenshots are excerpts from that actual flow. Evidence here covers the inspected synthetic case, not field effectiveness or real-device verification.

Prototypes were rendered at 390 px Light, 320 px Studio dark, 412 px Light, and at 200% root text at 390 and 320 px. Verified local image decode, document/phone width, available sheet buttons and simulated suggestion fill, cancel, Escape and focus return, Apply and Undo. The app’s actual programme write, relaunch, Back and storage transaction are implementation acceptance cases. [Review and specs](../../design/training-intelligence-review.md)
