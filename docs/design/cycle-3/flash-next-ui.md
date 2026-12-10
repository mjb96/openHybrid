# Flash handoff after V2

Use the [interactive Cycle 3 mockups](../../mockups/cycle-3/index.html) and the
[Studio contracts](experience-evolution.md). Each row is a separate PR and
requires owner approval of its slice and review head. Start with Home. Settings
can proceed independently once V2 is accepted. Sequence the workout cockpit
after its interaction specification and coordinate its Train entry with Home.

| Order and slice | Dependencies and source owners | Acceptance for the implementation PR |
| --- | --- | --- |
| 1. V7 Home and Train entry | V2 and the delivered V1 primitives. Use `js/home/today-card.js`, the Home layout owner, Train landing and the current session picker. Coordinate shared entry behavior with V8 and obtain the [routine visual spec](visual-spec-assignments.md) before changing routine creation. | Start, Resume or Review comes first and targets the exact session. Show three exercises by default, two with Compact, and expand the entire ordered prescription inline. Prove rest day, return after a break, no programme, same-date run and strength, and paused one-off/routine paths. Keep the week selection, check-in and backup truth. Run the Home Today, weekly-count and core ergonomics checks. |
| 2. V3 Settings directory | V1/V2, the [six-category directory](settings-architecture.md), and the assigned visual specs before affected leaves. Use the Settings registry, hash adapter and validated store. V6 Profile parity and V5b Data work keep their separate gates. | Show all six categories with one local search and one profile entry. Preserve exact search/row focus, query and scroll after Back, legacy aliases and local offline behavior. A disabled module produces no unavailable search result. Contextual Equipment edits return to the exact Plans or workout origin. Recorded weights, workout drafts and programme identity survive. Run Settings components, Settings scroll, registry and tap-map checks. |
| 3. V8 cockpit, then applicable C15 integration | V1/V2 plus approved typed position, session lifecycle and [superset layouts](visual-spec-assignments.md). Use the existing workout, set-entry, timer and receipt owners. Coordinate C4/C5 with the accepted scope and C15 with the lifecycle contract. | The current exercise and next set lead. Preserve the familiar five columns at supported widths, stack real fields at 320/200%, and keep rest and keyboard clear of entry. Reuse C1/W3/W4 behavior for valid tick, blank-only fill, recorded substitutions, effort, rest and drafts. Test warm-up, carry/hold, kg/lb, superset position, interruption, resume and failed Finish. One successful save opens one exact receipt. Run active workout, keyboard, set-row, finish-review and the physical Android gates when the owner has a candidate. |

All three slices need actual comparative Light and Studio Dark screenshots,
320/390/412 and 200% text coverage, keyboard and native Back evidence, and
exact-head required CI. Keep programme, stored training and metric ownership
with the existing owners.

V5a owns recoverable cross-store restore and reset. Existing Data links and
backup truth may be presented now. Preview, recovery and transaction behavior
depend on V5a. V15a owns verified update identity and diagnostics. V15b requires
V15a, legacy-worker and multi-client evidence, and V8/C15 workout/draft safety
before offering restart. Physical Android, installed-PWA acceptance, signing
and publication remain separate owner gates.
