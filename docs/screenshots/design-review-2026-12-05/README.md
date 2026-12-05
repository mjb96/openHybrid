# Studio design review images

Captured at local base `a06a7c1` with fictional data. The [walkthrough](../../design/studio-athlete-review.md) gives context and records the distinct manual Saturday flow. Browser retakes use the standard four-week fictional fixture with fixed Monday 30 November, Safari/Android hardware excluded. App captures and mockup renders are separate.

| Surface | Actual app in Light, 390 | Actual app in Studio dark, 320 | Proposed in Light, 390 | Proposed in Studio dark, 320 |
| --- | --- | --- | --- | --- |
| Workout rest | [First set](before-rest-light-390.png) · [Overlapping next row](before-rest-second-set-light-390.png) | [Live rest and PR](before-rest-dark-320.png) | [Clear row](proposal-workout-light-390.png) | [Clear row](proposal-workout-dark-320.png) |
| Plan editor | [Unreadable fields](before-plan-editor-light-390.png) | [Existing identity](before-plan-editor-dark-320.png) | [Studio inputs](proposal-plans-light-390.png) | [Reflow](proposal-plans-dark-320.png) |
| Effort | [Training mix](before-training-mix-light-390.png) | [Training mix](before-training-mix-dark-320.png) | [Rated coverage](proposal-effort-light-390.png) | [Rated coverage](proposal-effort-dark-320.png) |
| Muscle volume | [Map first](before-muscle-load-light-390.png) | [Map first](before-muscle-load-dark-320.png) | [Ranked sets](proposal-muscles-light-390.png) | [Ranked sets](proposal-muscles-dark-320.png) |

The repository’s separate theme capture command, `node scripts/theme-screenshots.mjs --out /private/tmp/openhybrid-design-captures`, also produced [active Light](theme-active-light-390.png), [set options dark](theme-set-sheet-dark-390.png), [Progress dark](theme-progress-dark-320.png) and [Plans Light](theme-plans-light-390.png) under a different fictional state. The live walkthrough inspected the exact History record, receipt, Library, Measures and Settings in-browser.
