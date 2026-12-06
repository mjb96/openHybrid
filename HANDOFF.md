# openHybrid — development handoff

*Snapshot: 2026-12-07, Australia/Sydney. Verify Git at the start of the next
session. A handoff records observed facts; it does not authorize scope by itself.*

## Design review addendum

On 5 December the local repository opened clean on `main` at `a06a7c1`.
The original documentation PR #469 is already in that history as `a18260f`.
The product review was performed at `a06a7c1` and saved on
`codex/product-design-review`. The production and device evidence below
remains tied to the revisions named there.

Read the [Studio athlete review](docs/design/studio-athlete-review.md) and
[canonical proposal order](docs/IMPROVEMENT_ROADMAP.md#269-studio-athlete-review--proposed-slices).
The owner accepted the direction and sequence in principle on 5 December.
The four standalone specs, [mockup board](docs/mockups/studio-design-review.html)
and [screenshot gallery](docs/screenshots/design-review-2026-12-05/README.md)
are available in the checkout. The order is **UX4 → G5 → PL9 → IM3 → IM2**.
G5 retained its existing roadmap scope and followed UX4 as a separate Android
implementation; it merged as `2908479`, with physical device verification still
outstanding.

The original Studio sequence is complete at product baseline `4a9b187`.
G5 physical-device verification remains an owner gate.

## Training intelligence handoff

On 7 December 2026 the product owner accepted the training intelligence design
direction and **TI1 → TI2 → TI3 → TI4 → TI5** in principle, then approved TI1's
scope, thresholds and implementation. The [canonical sequence](docs/IMPROVEMENT_ROADMAP.md#training-intelligence-design-and-handoff)
owns delivery status. The design package is PR
[#482](https://github.com/mjb96/openHybrid/pull/482) (green at `793989e`,
awaiting owner merge approval). TI1 is implemented on a separate stacked branch
from that handoff; TI2–TI5 are not started.

1. Read [AGENTS.md](AGENTS.md), the [design review and endorsed principles](docs/design/training-intelligence-review.md#accepted-principles), the [owner decisions](docs/design/training-intelligence-review.md#product-owner-decisions) and the [shared evidence contract](docs/design/training-intelligence-contract.md).
2. Take [TI1](docs/design/ti1-explain-next-session-target.md) first. Confirm the evidence thresholds, equipment scope and override behavior with the owner. Use the [interactive board](docs/mockups/training-intelligence.html) and [visual evidence](docs/screenshots/training-intelligence-2026-12-06/README.md) for the approved layout and states.
3. Extend the existing progression owner for Train and the saved receipt and run TI1's specified focused model and Chromium checks. Capture the actual before/after and exact workout identity, including sparse, partial and stale cases. Run `npm run verify` before committing and `npm run preflight` before a PR. Record actual evidence in the canonical ledger and handoff. The owner separately approves the exact merge head after all required checks pass.

### TI1 implementation — not merged

The product owner approved TI1's initial barbell scope, the 21-day recency
cutoff, the complete matching-prescription rule, the same activation and
planned-slot comparison, the removal of the automatic body-goal hold for
eligible lifts and one authoritative decision shared by Train and the saved
receipt. TI2–TI5 are **not started**.

The implementation is on `codex/ti1-explain-next-target`, stacked on the design
handoff (`codex/training-intelligence-design`, PR #482) because the approved
specification and ledger section are not on `main` yet. It is not merged or
deployed. One test-only gate repair (`test(progress): pin the evidence fixture
to mid-week`) is included so the required Monday browser inventory can pass;
it changes only `scripts/progress-hub-browser-check.mjs`.

Implemented: one scoped `evaluateProgressionDecision` owner in `js/engine.js`
(consumed by `computeDiagnosticForLift` and `session-recap.js`), exact
finished/lifecycle/row-count/load/basis/`tr` matching, the 21-day return gate,
the Double/Linear/Rep-first rules, repeated-miss and validated-effort holds,
feasible plate-rung selection, the same decision for the next verified receipt
slot, the post-start-only Use action, and the `Why this target?` evidence block.
History, PRs, set logging, programmes and non-barbell/J&T/Shed behaviour keep
their owners. No schema, dependency, network, permission or programme write.

Evidence: [38 focused model/receipt cases](tests/progression_evidence.test.js),
the extended [finish receipt browser check](scripts/finish-review-browser-check.mjs)
and [active-workout browser check](scripts/ux-active-workout-browser-check.mjs),
and the [before/after gallery](docs/screenshots/ti1-next-target/README.md).
Rendered captures cover 320/390/412 in Light and Studio dark, 200% text,
pre-start, the evidence disclosure, partial, returning, hard-effort and receipt
states. The same saved workout advanced to its next Monday slot shows the same
`107.5 kg × 5` and recorded-evidence sentence in Train and the receipt.

Local gates on 7 December 2026: `npm run verify` green (3,425 tests, typecheck,
precache, guards, smoke); `npm run preflight` green, **67/67** required browser
checks in 583.0 s at concurrency 3. Two automatic timeout retries passed
(including `plans-browse-browser-check.mjs`); no check was reported as a pass
without running.

Residual risk: stored history still has no per-set equipment-profile identity;
the current active plate inventory is used. Unsupported or changed barbell
evidence suppresses the increase rather than falling back to a generic rule.
The historical receipt projection uses the plan target and moved schedule
available when reopened; later workouts are cut off at the described session.
Owner merge approval is still required for the exact head.

## UX4 outcome

The design handoff merged on 5 December as `332f51c` (PR #471). The approved
first slice, [UX4 — next set clear during rest](docs/design/ux4-workout-rest.md),
merged as `c9129d9` (PR #472) after all required checks passed on approved head
`3058fe9`. It keeps the five set columns, checked-row record badges, timer state
machine, pause/adjust/skip actions and workout data; only presentation and the
live-PR announcement path changed. G5, PL9, IM3 and IM2 followed; the Studio
sequence is complete.

Evidence for the slice is in
[docs/screenshots/ux4-workout-rest](docs/screenshots/ux4-workout-rest/README.md):
before/after renders at 320/390/412 in Light and Studio dark, 200% text,
paused/completed states and a published 48px bottom inset. The dock clears the
nav by 8px and the focused next row by 8px, with four measured 44px controls.
No schema, migration, dependency, network or permission change is part of UX4.

Post-merge verification and release (run `47561686516`) passed: all browser
shards, static, Android, CodeQL and Cloudflare preview green; signed APK/AAB
built at **versionCode 1530 / versionName 1.0.1530**. The APK and AAB carry the
same signing certificate SHA-256 `170ad09e…8a7af0` as the previous release
(versionCode 1529). Production `openhybrid.app` serves `sw.js` SHA-256
`d52f0b8c…34ceed` plus matching `js/timers.js`, `js/workout.js` and
`css/styles.css`, identical to the merged staged web root. Packaged
`assets/www` also matches that staged root byte-for-byte.

## G5 outcome

[G5 — closed-app rest alerts](docs/design/g5-closed-app-rest-alerts.md) merged
as `2908479` (PR #476) from approved head `d44900d`; the merged tree matches the
approved head. The web timer remains authoritative and Android mirrors one
validated snapshot to one `AlarmManager` alarm with `SCHEDULE_EXACT_ALARM` plus
inexact fallback, foreground suppression, stable rest identity, cancellation on
every transition and a bounded 120-second stale cutoff. The receiver is
non-exported and there is no service, wakelock, polling, dependency or network
surface. One Settings row reports app-level notification permission and the Rest
Timer channel.

Post-merge run `47590658869` passed all required jobs and built signed
**versionCode 1534 / versionName 1.0.1534**. The APK and AAB carry the same
certificate SHA-256 `170ad09e…8a7af0` as versionCode 1530; packaged `assets/www`
matches the merged staged root byte-for-byte outside host-only
`.nojekyll`/`.DS_Store`. Production serves `sw.js` SHA-256
`a33d79cd…b262956c` with matching `js/timers.js`, `js/notifications.js` and
`js/settings/render.js`.

**Physical Android verification is NOT RUN.** The owner deferred it until after
merge using the signed APK. The
[device matrix](docs/design/g5-android-device-matrix.md) remains the release gate;
CI is not device evidence.

## Studio cycle outcome

The approved sequence **UX4 → G5 → PL9 → IM3 → IM2** is complete on `main` at
`4a9b187`:

| Slice | Merge | Signed release |
| --- | --- | --- |
| UX4 foreground rest / next set | `c9129d9` (#472) | versionCode 1530 |
| G5 closed-app rest alerts | `2908479` (#476) | versionCode 1534; **physical Android matrix NOT RUN** |
| PL9 plan editor identity | `87b9167` (#477) | versionCode 1536 |
| IM3 recorded set effort | `d63c680` (#479) | versionCode 1537 |
| IM2 muscle volume | `4a9b187` (#480) | versionCode 1538 |

Each merge used its approved head and the standard signed APK/AAB build; signing
continuity and packaged staged-root parity are recorded in the release evidence.
Production serves the merged roots. G5 physical Android delivery remains the one
outstanding release gate. The docs-only G5 release aggregation failure and stale
shard-artifact issue remain deferred technical debt in §5.

## 1. Read before implementing

Start with [AGENTS.md](AGENTS.md), then its linked product, design, architecture,
roadmap and acceptance documents. The repository is the briefing: no chat
history is required. The former long two-agent briefs are consolidated into
[docs/ENGINEERING_CONTRACTS.md](docs/ENGINEERING_CONTRACTS.md); no settled
implementation rule is intentionally discarded. `CLAUDE.md` is the mandatory
read shim, not a competing brief.

## 2. Exact baseline and repository state

| Item | State at this handoff |
| --- | --- |
| Repository | `mjb96/openHybrid`; public GitHub repository, AGPL-3.0-only source. Local-first static PWA and Android wrapper. |
| Production baseline verified in this handoff | `4a9b18785f397478f4171132ec548e642708727f` (`4a9b187`), PR [#480](https://github.com/mjb96/openHybrid/pull/480), squash-merged 6 December Sydney from approved head `c3a28d4`. Previous product baseline: `d63c680` (IM3, PR #479), `87b9167` (PL9, PR #477), `2908479` (G5, PR #476), `c9129d9` (UX4, PR #472). |
| Last product feature head | IM2 merged from `feat/im2-muscle-volume` (`c3a28d4`) as `4a9b187`. No new product slice is merged. TI1 is implemented on `codex/ti1-explain-next-target` and awaits approval; TI2–TI5 are not started. The earlier UX3 head `94c724f` and release-fix head `68f1fb8` are also merged; do not cherry-pick them again. |
| Documentation work | Agent handoff merged as `a18260f` (PR #469). The Studio design review merged as `332f51c` (PR #471). The Studio cycle closeout is `05be494` (PR #481). The training intelligence design handoff is PR [#482](https://github.com/mjb96/openHybrid/pull/482); the Monday-only Progress fixture repair is included in that PR (it was briefly isolated as #483, now closed). PR #482 is green and awaits owner merge approval. |
| Production | [openhybrid.app](https://openhybrid.app/) on Cloudflare Workers. For `4a9b187` the Cloudflare production build passed; served `sw.js` cache `openhybrid-v122-h2f84de1017b5` with `css/progress.css`, `js/analytics/views/view-muscle-load.js`, `js/analytics/views/view-muscles.js`, `js/analytics/muscles.js`, `js/app.js` and `index.html` matching the merged staged root. Root returns 200. |
| Toolchain | Declared Node `>=20 <23`; GitHub runs Node 20. The handoff workstation now selects **Node 22.23.5** via Homebrew `node@22` (keg-only, `/opt/homebrew/opt/node@22/bin`, npm 10.9.9) with a clean `npm ci`. The pre-existing system Node 24.16.0 at `/usr/local/bin/node` is intact and unmodified; `brew unlink node@22` reverts the PATH default. Do not alter `engines` to accommodate a local version. Observed macOS 15.6.1, Chromium for Testing 1255 (Playwright 1.65.1). Android JDK 17 / Gradle 8.13 in CI. |
| Worktree | At session start run `git status --short`, `git branch --show-current`, `git log --oneline -15` and check the actual remote/PR if authorized. Keep other agents' WIP intact. Do not push to the default branch. |

Other local worktrees were observed but not edited or claimed clean:
`codex/local-ex1-integration` at `c8878ac`, `ex1/library-lazy` at `a19c5f3`,
the preserved detached OpenCode WIP `ec104ca`, and the detached UX1 baseline
`56d74ca`, plus old temporary baseline worktrees marked prunable by Git. They
are **not** the current product baseline. Do not prune/delete/reuse them or
resume OpenCode in one by mistake. Check `git rev-parse --show-toplevel`,
branch and commit; coordinate with the owner before touching any saved WIP.

Recent product integration in sequence:

| PR / merged commit | Purpose |
| --- | --- |
| #458 `cd264ed` | EX2 exercise detail; domain branding, staged offline root and preview. |
| #459 `6c0a9d7` | Three deterministic browser check shards with aggregate coverage. |
| #460 `56d74ca` | EX4, navigation/tap map and repository hygiene. |
| #461 `39c73b5`, #462 `05bae31` | UX0 synthetic data and UX1 active workout, corrected owner findings. |
| #463 `24fe240` | UX2 Today decision and one-tap strength start. |
| #465 `4dbef0e` | Studio visual identity across app; full Today workout disclosure. |
| #466 `9a197a4` | Installed PWA legacy launch redirect fix; owner confirmed working. |
| #467 `e125ed8` | UX3 Studio finish receipt; exact History/progression, no old form animations. |
| #471 `332f51c` | Studio design handoff, proposals and visual references. |
| #472 `c9129d9` | UX4 foreground rest dock and next-set clarity; signed versionCode 1530. |
| #476 `2908479` | G5 closed-app rest alerts; automated verified and signed versionCode 1534. Physical Android matrix still outstanding. |

## 3. Settled decisions from owner review

- The owner selected Studio (warm paper/charcoal, typography and teal, quiet
  dividers), and rejected a first implementation that still felt card-heavy.
  Do **not** recreate generic cards, floating glossy nav or a new palette.
  See real [visual references](DESIGN_SYSTEM.md#8-approved-visual-references-actual-app-not-mockups).
- Home must show the entire today's workout: three-row compact preview with
  an inline Show all N disclosure, actual targets and optional previous values.
  Do not silently truncate to the first three exercises or add a second sheet.
- Strength now leads the experience. The active logger is current-exercise first,
  not an information card stack. Five-column input row, one explicit Use and tick,
  real previous/progression, rest and exact completion remain central.
- The old Free Exercise DB photographic crossfade/form thumbnails were disliked
  and removed: 284 still files, ~3.8 MB of payload and the renderer, no longer in
  shipped cache. Keep reviewed written technique and safety as a quiet link after
  sets; do not ship substitute GIFs or openGym/Gym-visual media without approved
  rights/coverage/offline design. No copied competitor code/assets.
- UX3 actual result: saved receipt shows factual title/date, measured volume or
  distance/sets/time, actual record evidence, comparable prior performance,
  completed lifts in order, next prescribed load when valid, next plan day, and
  fixed Done/History/Progress. Exact History saved record remains editable.
  Multiple same-date activities are not misrepresented as one run route.
- No accounts/back end/cloud sync or new metric family. Local state, archives,
  explicit exports/Android mirror and single owner for metrics/settings. New
  running features and public release parked; hardware testing outstanding.

## 4. Verification evidence (UX3 product baseline)

- `npm run verify` passed (full Node suite, typecheck, generated precache,
  workflow/theme guards and smoke). No schema migration; no new runtime dependency
  or media. Real active-workout gate passed, including offline written technique.
- `npm run preflight` first run passed 66/67 browser checks; performance baseline
  timed out once waiting for legacy offline `/index.html` bootstrap (548.0s full
  browser wall clock, concurrency 3). The unchanged
  `scripts/performance-baseline.mjs` then passed **twice in isolation**, including
  online/offline manifest and legacy URL, direct-file host and retained local
  state. Do not hide the original timeout or assert its root cause is established.
- Real Train → Resume → Finish → Summary/Breakdown → exact History passed at
  320/390/412px in light/dark and 320px/200% root text. The 200% overflow found
  during development was fixed and re-verified; footer/action remained visible.
  [Light receipt](docs/screenshots/recap-390-light.png),
  [dark receipt](docs/screenshots/recap-412-dark.png) and new
  [active light](docs/screenshots/studio-current-active-light.png)/
  [dark](docs/screenshots/studio-current-active-dark.png) are actual isolated
  fictional-state captures. The active-workout screenshot pass also ran for
  this handoff; no real stored training was accessed.
- PR #467: both required-verification runs were green, **every** browser shard
  and both aggregate reports passed. Authoritative PR run
  [47410302880](https://github.com/mjb96/openHybrid/actions/runs/47410302880)
  browser shards 7m48s / 5m55s / 7m58s, aggregate 15s, web static 1m56s,
  Android 2m37s. Duplicate push run
  [47410258342](https://github.com/mjb96/openHybrid/actions/runs/47410258342)
  also passed. Private Semgrep passed 40s; Cloudflare preview passed; CodeQL
  skipped by design for this private repository. Merge state was CLEAN before
  squash merge. Not a physical Android device test.
- Served worker cache content ID `openhybrid-v122-hf20e064a2a90`, served worker
  SHA-256 `93eab8c015961ce05c47f3a86f19a876ea8b588f747a227a68aab9d823514e83`
  and served recap SHA-256
  `28681018441a8295a01070502844ca75058a9eadd3968e466885ed7271bfa9a9`.
  They matched the merged product files after deployment; future commits
  legitimately change these hashes. Check current assets rather than pinning
  tests to a stale version.
- Live Chromium smoke with a fresh, explicitly dated synthetic session: actual
  Resume → Finish showed Upper Strength, 425 kg, one working set and a 99.2 kg
  estimated 1RM record (previous 93.3 kg); History opened Upper Strength.
  Worker controlled the page with the cache above; offline legacy entry booted
  at the canonical root with zero JavaScript page errors. This is browser
  evidence, not a physical installed-Android test.

## 5. Open issues and next implementation order

Documentation-slice verification: `npm run verify` passed, including the new
agent-entrypoint, design-token/schema/Settings fact, relative-link and PR
template contracts; staged-root tests assert internal Markdown/docs stay out of
production. The active-workout Chromium check passed with fresh screenshots;
each referenced visual was inspected. No app/runtime changes relative to the
merged product baseline.

On 2026-12-05 the agent workflow documentation branch was re-verified on the supported Node 22.23.5 toolchain:
`npm run verify` green (complete Node suite, no failures, smoke OK). Its first
full `npm run preflight` reported **66 of 67** — the single failure was the
pre-existing installed-launch defect, not this slice, and it was reported as a
red gate rather than hidden. That defect merged as `4886f8b`; the workflow documentation branch was
rebased onto it and merged as `a18260f`. The two 180 s timeouts
in that earlier run (`muscle-load`, `modal-accessibility`) passed on the
automatic retry and are treated as machine contention, not defects.

| Item | Status / next owner |
| --- | --- |
| Agent workflow docs | Merged as `a18260f` (PR #469). Contracts and accepted operating model guide the proposed Studio slices. |
| Installed legacy offline launch | **Fixed, merged (`4886f8b`) and verified in production.** Versioned modules are served from their own cache, so the cached shell cannot mix releases and the offline launch hydrates. 40/40 launches and 8/8 update lifecycles in CI; 5/5 production offline launches; served `sw.js` digest matches. |
| Android hardware | Not run. Human/device checklist, real permission/GPS/Health Connect/reminder/**closed-app rest alert**/file provider/mirror/backup/Back/keyboard/offline checks with actual build. Desktop/Android CI not evidence of hardware. |
| Replacement movement animation | Blocked on source/licensing/design approval; keep written guidance and no media. Lead/owner decides before implementation. |
| Cloudflare injected analytics | **Confirmed present** in the 2026-12-05 production smoke: Cloudflare injects its Web Analytics beacon into the response and strict CSP blocks it (console error, no telemetry sent). Dashboard matter, not permission to allow it. Recheck/disable only with owner authorization. |
| Deferred CI technical debt | The docs-only merge `9b40ad6` triggered release run `47597143617`; Web verification failed first on the known `performance-baseline` upgrade flake, then selected the **stale first-attempt shard-2 artifact** after shard 2 passed on rerun. The new shard-2 report with the unchanged shards 1/3 passes 67/67; the signed build was skipped. The same upgrade flake recurred during TI1 exact-head runs on 7 December; a fresh same-SHA run passed all 67 browser checks and the TI1 checks were green. Deferred; no infrastructure fix in the IM3/TI1 cycles. |
| Next UI/feature | TI1 is implemented on `codex/ti1-explain-next-target` (stacked on the design handoff PR #482) and awaits exact-head owner approval; TI2–TI5 are not started. See the [training intelligence handoff](#training-intelligence-handoff) and [TI1 implementation](#ti1-implementation--not-merged). |

### R-PWA-FIX-1 — outcome (merged 2026-12-05 as `4886f8b`)

**Status:** merged in PR [#468](https://github.com/mjb96/openHybrid/pull/468) as
`4886f8b`, deployed and verified in production. Four commits: regression test
(`5ec1f60`), worker fix (`686bde4`), roadmap evidence (`cfd59d4`) and a harness
hardening pass (`68f1fb8`). Evidence and rejected alternatives are in
[`docs/IMPROVEMENT_ROADMAP.md` §26.8](docs/IMPROVEMENT_ROADMAP.md).

**Selected solution:** a module listed in `REQUIRED_ASSETS` is immutable for its
release, so it is served cache-first from the same `CACHE_NAME` as the shell and
CSS. Modules outside the precache keep network-first plus the runtime cache. No
dependency, schema, UI or storage change; `CACHE_NAME`, install/activate,
`skipWaiting`, `clients.claim`, the canonical redirect and app identity are
untouched. Updates still arrive because any asset edit changes the content hash
in `CACHE_NAME`, so `sw.js` bytes change, the new worker installs atomically,
claims the client and `js/sw-reload.js` reloads it.

**Rejected:** an isolated/cloned request for the network-first fetch (does not
fix release consistency: the blocked-update assertion fails by construction);
stale-while-revalidate (background revalidation writes next-release modules into
the active versioned cache, producing a mixed graph on the next document); a
`navigator.onLine` short-circuit (4/6 failures, and the worker still reports
online under emulation; an explicitly rejected sole signal).

**Verification on the fix branch:** the repeated launch guard (five launches per
run, both hydration markers) failed in every pre-fix run, including against the
final harness, and passes 40/40 launches across eight runs. Update lifecycle
8/8 — blocked update stays self-consistent, interrupted install keeps the working
cache complete, offline remains usable, completed upgrade retires the old cache
with training intact. `npm run preflight` green: all 67 browser checks (496.2 s)
plus the full Node suite. Startup medians 114→104 ms first paint, 668→693 ms
cold start, 320→325 ms open workout — within run-to-run variance, identical DOM
and heap. No physical-device test was performed.

**Remaining risks:** a deploy that lands between a document load and the first
worker install can still pair that document with the newer installed cache — the
pre-existing update window, not made worse by this change. The exact reason
Chromium cancelled the worker-served module is removed rather than explained.
The upgrade guard drives the local fixture server, not a Cloudflare deployment.

**Integration:** `4886f8b` is in `main`. Subsequent commits include the
workflow handoff (`a18260f`) and the release gate fix (`a06a7c1`).

This was a diagnostic, not permission to change UX. When the device gate and
this risk are addressed, Codex specifies the next smallest experience slice
using measured friction, precise layout and explicit tests.

## 6. Start and finish each handoff

```bash
git status --short
git branch --show-current
git log --oneline -15
npm run verify
```

Read the actual affected code and contracts first. Use a single owned branch,
no real stored data, no broad refactor and no unsolicited feature scope. Return
what changed, actual evidence, risks and the next bounded task. Update this
date-stamped snapshot and canonical roadmap as appropriate. Push/PR/merge only
as authorized; reviewer is Codex, owner sets release/product decisions.
