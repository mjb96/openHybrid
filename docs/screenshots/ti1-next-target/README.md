# TI1 — explain the next session target

Delivered as `49f53f9` (PR #484), signed release 1.0.1541.

Real Chromium renders of the cockpit and saved receipt for one fictional
athlete: four completed 80 kg × 5 bench sets on 23 November, a fresh 30
November session, and the 4 × 5 prescription from the synthetic programme.
Before captures use `main` at `05be494`; after captures use the TI1
implementation branch. Light is 390, Studio dark is 320 unless named.

## Before / after

| Scenario | Before | After | Codex proposal |
| --- | --- | --- | --- |
| Cockpit, 390 Light | [Before](before-cockpit-light-390.png) | [After](after-cockpit-light-390.png) | [Proposal](../training-intelligence-2026-12-06/ti1-proposal-light-390-100.png) |
| Cockpit, 320 Studio dark | [Before](before-cockpit-dark-320.png) | [After](after-cockpit-dark-320.png) | [Proposal](../training-intelligence-2026-12-06/ti1-proposal-dark-320-100.png) |
| Cockpit, 412 Light | [Before](before-cockpit-light-412.png) | [After](after-cockpit-light-412.png) | — |
| Cockpit, 390 Studio dark | [Before](before-cockpit-dark-390.png) | [After](after-cockpit-dark-390.png) | — |
| Cockpit, 320 Light | [Before](before-cockpit-light-320.png) | [After](after-cockpit-light-320.png) | — |
| Cockpit, 412 Studio dark | [Before](before-cockpit-dark-412.png) | [After](after-cockpit-dark-412.png) | — |
| Pre-start preview, 390 Light | [Before](before-cockpit-light-390-prestart.png) | [After](after-cockpit-light-390-prestart.png) | — |
| 200% text, 390 Light | [Before](before-cockpit-light-390-200.png) | [After](after-cockpit-light-390-200.png) | — |
| 200% text, 320 Studio dark | [Before](before-cockpit-dark-320-200.png) | [After](after-cockpit-dark-320-200.png) | — |
| Why this target? disclosure, 390 Light | [Before](before-cockpit-light-390-disclosure.png) | [After](after-cockpit-light-390-disclosure.png) | — |
| Saved receipt, 390 Light | [Before](before-receipt-light-390.png) | [After](after-receipt-light-390.png) | — |
| Saved receipt, 320 Studio dark | [Before](before-receipt-dark-320.png) | [After](after-receipt-dark-320.png) | — |
| Partial receipt (2 of 4 sets) | [Before](before-receipt-partial-light-390.png) | [After](after-receipt-partial-light-390.png) | — |
| Partial latest workout in Train | [Before](before-partial-cockpit-light-390.png) | [After](after-partial-cockpit-light-390.png) | — |
| Return after 28 days | [Before](before-returning-light-390.png) | [After](after-returning-light-390.png) | — |
| Hard effort (failure flag) | [Before](before-hard-light-390.png) | [After](after-hard-light-390.png) | — |
| Hard effort, 320 Studio dark | [Before](before-hard-dark-320.png) | [After](after-hard-dark-320.png) | — |

## What changed

- The old **Suggested load / 82.5kg × 5 reps** block now reads **Suggested next
  set / 82.5 kg × 5** and names the recorded evidence: **You reached 5 reps on
  all 4 sets at 80 kg on 23 Nov.**
- The old separate stall/fatigue banner no longer competes with the load focus
  for eligible barbell prescriptions; the reason lives in the same block.
- Before Start the suggestion is readable but the write action is hidden. After
  Start the existing **Use 82.5 kg** action fills blank rows only and never
  completes a set.
- **Why this target?** sits inside the existing previous-session disclosure,
  with the source date and the actual rep sequence (80 kg × 5, 5, 5, 5) above
  the set rows.
- A partial last workout no longer produces an increase. Train falls back to
  **Last time** with **The last workout has no complete matching prescription.
  Use the plan or choose your load.** The receipt omits the next line entirely.
- A 28-day return falls back to **Last time** with **Your last comparable
  workout was 28 days ago. Choose your starting load today.**
- A completed prescription with a valid failure flag maintains **80 kg × 5**
  and says **Your last session included a set marked as failure. Keep the
  weight and repeat the target.**
- The saved receipt uses the same decision for the next verified slot:
  **Next time 107.5 kg × 5** with the same recorded-evidence sentence.

## Measured evidence

- Horizontal overflow is 0 px at 320/390/412 in Light and Studio dark and at
  200% root text. The 200% layout stacks the action beneath the reason.
- The pre-start preview has no visible write control; the action appears only
  once the session is active.
- The suggestion action is at least 44 px. The existing 320/390/412 and 200%
  cockpit browser contract remains green.
- The same saved workout was advanced to its next matching Monday slot: Train
  rendered **107.5 kg × 5** and the same **You reached 5 reps on all 4 sets at
  105 kg on 3 Aug.** sentence as the receipt.
- No data, schema, programme, dependency or network change is part of TI1.

Reproduce:

```sh
# Before, from a clean main worktree
node scripts/ti1-next-target-screenshots.mjs --root=/path/to/main --prefix=before

# After, from the TI1 branch
node scripts/ti1-next-target-screenshots.mjs --prefix=after
```
