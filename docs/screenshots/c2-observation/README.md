# C2 · Observation before measurement

Real Chromium captures from the C2 weigh-in and wellness paths. The fixture is
synthetic: two dated weigh-ins and an 80 kg goal, with no record for today.

| Image | What it shows |
| --- | --- |
| `weighin-new-light-390.png` | A new date starts blank. **Last recorded** and **Goal** are separate read-only rows, and **Use last value** is an explicit action. |
| `weighin-existing-light-390.png` | An existing date opens its own 85.9 kg value with **Save changes**; last recorded and goal remain separate. |
| `weighin-new-dark-390.png` | The same decision in Studio dark. |
| `weighin-new-light-320-200.png` | 320 px at 200% text: the context wraps, recent rows stay readable, Use last value remains 44 px and the sheet has no horizontal overflow. |
| `wellness-blank-light-390.png` | A new check-in starts unanswered: blank sleep, no pressed ratings and an explicit “leave anything else blank” instruction. |
| `wellness-zero-light-390.png` | An explicit 0 h sleep is saved as a real observation; unanswered mood/soreness remain unselected and the form switches to Save changes. |

The focused check
[`scripts/c2-observation-browser-check.mjs`](../../../scripts/c2-observation-browser-check.mjs)
also covers invalid/future date saves, per-date typed drafts, failed bodyweight
and wellness writes, the missing-vs-zero marker and a dated lb → canonical kg
round trip.
