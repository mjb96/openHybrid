# UX4 — rest dock implementation evidence

Rendered from the real cockpit with the repository's synthetic athlete, fixed
Monday 30 November clock and fictional data. Before captures use `main` at
`332f51c`; after captures use the UX4 branch.

## Before / after

| Scenario | Before | After | Codex proposal |
| --- | --- | --- | --- |
| 390 Light, second bench set | [Before](before-rest-second-set-light-390.png) | [After](after-rest-second-set-light-390.png) | [Proposal](../design-review-2026-12-05/proposal-workout-light-390.png) |
| 390 Studio dark, second bench set | [Before](before-rest-second-set-dark-390.png) | [After](after-rest-second-set-dark-390.png) | — |
| 320 Studio dark, second bench set | [Before](before-rest-second-set-dark-320.png) | [After](after-rest-second-set-dark-320.png) | [Proposal](../design-review-2026-12-05/proposal-workout-dark-320.png) |
| 412 Light, second bench set | [Before](before-rest-second-set-light-412.png) | [After](after-rest-second-set-light-412.png) | — |
| 412 Studio dark, second bench set | [Before](before-rest-second-set-dark-412.png) | [After](after-rest-second-set-dark-412.png) | — |
| 320 Light, 200% text | [Before](before-rest-second-set-light-320-200.png) | [After](after-rest-second-set-light-320-200.png) | — |
| 320 Studio dark, 200% text | [Before](before-rest-second-set-dark-320-200.png) | [After](after-rest-second-set-dark-320-200.png) | — |
| 390 Light, 200% text | [Before](before-rest-second-set-light-390-200.png) | [After](after-rest-second-set-light-390-200.png) | — |
| 390 Studio dark, 200% text | [Before](before-rest-second-set-dark-390-200.png) | [After](after-rest-second-set-dark-390-200.png) | — |
| 390 Light, 48px bottom safe area | — | [After](after-rest-second-set-light-390-inset.png) | — |
| 390 Studio dark, paused | [Before](before-rest-paused-dark-390.png) | [After](after-rest-paused-dark-390.png) | — |
| 390 Studio dark, complete | [Before](before-rest-complete-dark-390.png) | [After](after-rest-complete-dark-390.png) | — |

At 390 the dock is 69px tall, 16px from each content edge, 8px above the nav.
The next row ends 8px above the dock. At 200% text the dock becomes 140px tall
and places Pause/clock on row one with −15/+15/Skip on row two; all four controls
remain at least 44×44px. At 320/390/412 the measured horizontal overflow is 0px.
The 3:00 rest is the resolved compound-lift duration; the mockup's 1:00 is
illustrative copy.
