# openHybrid — development handoff

*Snapshot: 2026-12-05, Australia/Sydney. Verify Git at the start of the next
session. A handoff records observed facts; it does not authorize scope by itself.*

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
| Repository | `mjb96/openHybrid`; private GitHub repository, AGPL-3.0-only source. Local-first static PWA and Android wrapper. |
| Product `main` / latest merged baseline | `e125ed8288cef4229ecb219514914b8d3218301e` (`e125ed8`), PR [#467](https://github.com/mjb96/openHybrid/pull/467), squash-merged 5 December Sydney. |
| Last product feature head | `94c724f753497fb55aba2b63d1b13b345e68e798` (`codex/ux3-studio-recap`, now merged). Do not cherry-pick it again onto main. |
| Documentation work | `codex/agent-handoff` — this documentation/test-guard slice, separate from the UX3 PR. The target base is the merged `e125ed8`. Read `git log -1` for the actual documentation commit (a document cannot predict its own commit hash). Local, not a claim of a second merged PR. |
| Production | [openhybrid.app](https://openhybrid.app/) on Cloudflare Workers. After deployment the root returned 200, live `js/session-recap.js` and `sw.js` exact SHA-256 matched `e125ed8` contents; the old bench press photo URL returned 404. |
| Toolchain | Declared Node `>=20 <23`, use Node 20–22. GitHub runs Node 20. The local shell observed Node 24.16.0, outside the declared range; use supported Node on the next agent's machine. Do not alter `engines` to accommodate a local version. Android JDK 17 / Gradle 8.13 in CI. |
| Worktree | Documentation branch is the expected handoff workspace. At session start run `git status --short`, `git branch --show-current`, `git log --oneline -15` and check the actual remote/PR if authorized. Keep other agents' WIP intact. Do not push to the default branch. |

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
merged product baseline. The complete product browser inventory passed in the
UX3 GitHub run; a separate docs-only full browser run/CI is not claimed and
must be executed before a documentation PR is opened under the normal gate.

| Item | Status / next owner |
| --- | --- |
| Agent workflow docs | This local slice: review exact file/links/guard tests, approve before publishing. No runtime/UI edits in this documentation branch. |
| Installed legacy offline launch | Observed intermittent timeout locally once; no reproduction in two isolated runs and both CI aggregates green. Diagnostic below is the recommended first bounded OpenCode task; do not invent a fix. |
| Android hardware | Not run. Human/device checklist, real permission/GPS/Health Connect/reminder/file provider/mirror/backup/Back/keyboard/offline checks with actual build. Desktop/Android CI not evidence of hardware. |
| Replacement movement animation | Blocked on source/licensing/design approval; keep written guidance and no media. Lead/owner decides before implementation. |
| Cloudflare injected analytics | Earlier production CSP noise from an injected Web Analytics script (blocked by `script-src 'self'`); the Dec 5 plain HTTP fetch did not contain the beacon marker, so current dashboard status is unconfirmed. Dashboard matter, not permission to allow it. Recheck/disable only with owner authorization. |
| Next UI/feature | Lead reviews the actual new flow and prioritises one measured friction point. New running/platform/feature expansion is not authorized. |

### Recommended next OpenCode task — R-PWA-DIAG (proposed, not started)

**Objective:** determine whether the observed one-off legacy installed-PWA
offline-launch timeout is repeatable. Protect the UX3 deployment and the
previous installed-launch fix; gather actionable evidence for Codex. No feature
work and no speculative cache rewrite.

**Scope / non-goals:** isolated local staged-web test with authored fake data,
unchanged manifest/worker first. No actual athlete storage, production settings,
new analytics, styling, package upgrades, timeout increases or weakened checks.
No product code change unless a concrete reproduced failure is agreed with
the lead; do not mix other defects or movement-demo work into this task.

**Relevant files / owners:** `scripts/performance-baseline.mjs` (existing
production-like canonical redirect and direct-file server),
`scripts/browser-runtime.mjs`, `scripts/stage-web-root.mjs`, `manifest.json`,
`sw.js` and `js/sw-reload.js`, existing PWA contracts in
`docs/ENGINEERING_CONTRACTS.md`. Exact product baseline e125ed8, use approved
handoff branch or latest merged docs after review. Start with `npm run verify`.

**Required layout/interaction:** unchanged. Fresh install root, root boot after
controller, existing `/index.html` shortcut resolves to canonical root on
redirecting host; direct-file host keeps path. Both entry URLs display and
hydrate normally online/offline without user action, and the same stored
fictional weeks are intact. No extra screens, prompts or generic error copy.

**Technical / edge cases:** repeat unchanged `node scripts/performance-baseline.mjs --required`
on supported Node, preferably three independent isolated runs; record context,
response status/final URL, controller/cache name, JS/request failure and boot
marker **if** a failure recurs. Preserve old computed app ID `/index.html`,
manifest `./`, direct host behavior, real offline and installed update. Do not
replace a real test with simulated DOM/programmatic success. If failure cannot
be reproduced, report no reproduction and stop; a guessed "fix" is not progress.
If repeatable, supply minimal reproduction and narrow candidate owner to Codex
for approval before implementation.

**Acceptance:** unchanged performance gate passes all its existing assertions
on repeated runs or provides a precise repeatable failure trace; no known
product behavior/verification gate weakened, no state loss. Document actual
commands/results, environment/limitations and no-op where appropriate. Any
approved fix subsequently requires unit/targeted browser tests plus full
`npm run preflight` and all GitHub checks. Use
[ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) report format.

This is deliberately a diagnostic, not permission to change UX. If the owner
supplies a different approved task, implement that task's spec instead. When
the device gate and this risk are addressed, Codex specifies the next smallest
experience slice using measured friction, precise layout and explicit tests.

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
