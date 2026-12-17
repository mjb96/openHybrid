# openHybrid — instructions for all coding agents

*Working agreement: 2026-12-05. This is the single agent entrypoint (Codex, OpenCode, Claude and others).*

## Read first

Read these in order before editing; this is not an invitation to implement the entire roadmap.

1. [`PRODUCT.md`](PRODUCT.md) — product purpose, priorities and explicit non-goals.
2. [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) — **Studio is the approved visual language**; use the named components and screenshots, not a new design.
3. [`ARCHITECTURE.md`](ARCHITECTURE.md) — module ownership, state, data boundaries and where to make a change.
4. [`ROADMAP.md`](ROADMAP.md) and the current delivery view of [`docs/IMPROVEMENT_ROADMAP.md`](docs/IMPROVEMENT_ROADMAP.md) — sequencing and evidence; the latter is the canonical delivery ledger.
5. [`HANDOFF.md`](HANDOFF.md) — last known branch, work, unresolved risks and the next bounded task. Verify its snapshot against Git before relying on it.
6. [`ACCEPTANCE_CRITERIA.md`](ACCEPTANCE_CRITERIA.md) — mandatory gates and task-spec format.

For the affected subsystem, also read the matching bullets in
[`docs/ENGINEERING_CONTRACTS.md`](docs/ENGINEERING_CONTRACTS.md) (the former long
brief; detailed behaviour and regression contracts are preserved there), its
actual source/tests and the relevant section of [`docs/UI_REVIEW.md`](docs/UI_REVIEW.md).
Historical screenshots, audits and plans explain earlier decisions; use the
current code and the documents above when they disagree. Flag a contradiction
instead of choosing an architecture or changing product direction silently.

## Division of responsibilities

Active goal: experience-first, strength-first Studio refinement and reliable
daily training. Public release and new running/platform scope remain parked.
Do not create parallel progress, audit, or checklist trackers.

| Role | Owns | Does not do unilaterally |
|---|---|---|
| Human owner | Product priorities, approval of scope/design, real-device tests, accounts, legal/licensing and release authorization | Hand over real health data or credentials to solve a test |
| Codex (lead) | Architectural boundaries, product/design specifications, priority, cross-cutting decisions, senior review, release recommendation | Approve a new feature as delivered merely because code exists |
| OpenCode / DeepSeek Flash (implementer) | The agreed slice: implementation, maintenance, tests, bug fixes, evidence, self-review and handoff | Redesign screens, invent new product scope, change persistence/metric ownership, bypass checks or merge without authorization |

### Operating model (owner-approved 5 December 2026)

- The **product owner is the ultimate authority** for task and specification
  approval. An approved specification authorises the work; do not re-request
  approval for decisions it already covers.
- **OpenCode is the primary implementation engineer.** Routine implementation,
  testing, debugging, documentation, Git and CI management do not need Codex
  involvement. Escalate only the triggers listed above (new product scope,
  significant UI/visual change, architecture, schema/migration, data or security
  risk, significant new dependency, change to established principles).
- **Codex is reserved for** significant product and visual design, architectural
  decisions and complex cross-cutting reviews. Routine reviews are the
  implementer's self-review plus the PR evidence.
- **ChatGPT may assist the owner** with planning, implementation specifications,
  prioritisation and reviewing engineering reports. It does not authorise scope.
- **Verification is risk-proportionate.** The repeated-trial requirement (for
  example 30 launches) applies to material intermittent reliability defects
  where repetition is the right evidence; ordinary bugs need the existing
  targeted tests and gates. Never conceal a flaky test, weaken a gate, or claim
  a check that was not run.
- **Merging is never automatic.** The owner authorises each merge, and all
  required checks must be green first. Approval applies to one exact HEAD SHA;
  any new commit, rebase or force-push requires fresh owner approval.

Agents work from the *same* contracts. The implementation agent may choose
local implementation details, not layout hierarchy or product semantics that
the specification leaves unresolved. Ask the lead/owner for a decision when
the acceptance criteria, design, stored data meaning or scope materially conflict.
If an unrelated defect is discovered, capture reproduction and evidence in the
handoff; do not expand the slice unless it blocks acceptance or data/security safety.

## Session and Git workflow

1. **Inspect.** Read `git status --short`, `git branch --show-current`, `git log --oneline -15`, the current handoff and open PRs if network access is authorized. Do not reset, overwrite or move another person's work. One branch/worktree owner at a time; coordinate before editing overlapping paths.
2. **Specify.** State the task in one sentence and read or write the bounded specification using `ACCEPTANCE_CRITERIA.md`. Confirm scope, explicit non-goals, source owners, tests, screens and acceptance. A safe, mechanical fix can use a short spec; a UI feature needs a concrete design and states before implementation.
3. **Branch.** Make the smallest complete shippable change on a short-lived feature branch from current `main` (e.g. `codex/…` or an owner-approved OpenCode branch). No direct push to `main`, no force-push of shared branches, no speculative refactors or dependency upgrades. Preserve WIP; do not create competing implementations.
4. **Implement with proof.** Add failing regression coverage where practical, implement with existing modules/components, then run targeted checks as you work. Inspect the complete diff; search the defect class within the agreed scope and fix every applicable instance or explicitly report the remainder. Avoid unrelated edits or new TODOs disguised as a solution.
5. **Gate locally and classify risk.** Run `npm run verify`, the browser checks that cover the changed surfaces, and any focused audit. Run the full `npm run preflight` only for a high-risk change (see the verification table). Re-run a failure and record the cause; never claim a check that was not run.
6. **Record evidence.** Produce the implementer report: summary, files, acceptance matrix (DONE/BLOCKED/NOT APPLICABLE + evidence), exact commands/results, screenshots inspected, data/migration impact, residual risks and next steps. Record a change in the canonical roadmap only when evidenced; keep the last ten session-log entries and archive older ones verbatim in `docs/ROADMAP_ARCHIVE.md`. Reconcile `HANDOFF.md` before handing over.
7. **Commit and open the exact head.** Commit logical changes after local gates and push a PR. Open/push PRs, merge, delete branches or do outward-facing actions only with owner authorization. The PR head is the SHA that will be reviewed and approved; do not amend or rebase it after approval.
8. **Use exact-head CI as the gate.** The PR's single `Required verification` run is authoritative: static, all 72 browser checks, Android, and the fail-closed docs-only classification. A newer push cancels the superseded run. **Never merge a pending, cancelled, skipped or failing required check.** No bypass, auto-approve or weakening CI to ship.
9. **Merge and close out.** The owner approves one exact HEAD SHA; all required checks must be green first. Squash-merge only that SHA, verify the merged tree matches the approved tree, and sync a clean local `main`. Prune verified retired branches only if safe and authorized. Record the delivered evidence in the roadmap/handoff. Follow [`docs/versioning.md`](docs/versioning.md): OpenHybrid remains pre-1.0 development on the `0.9.0` initial semantic baseline until the approved roadmap and release-readiness gates are complete; `v1.0.0` is reserved for the first complete, stable public GitHub release. `package.json` `version` is the single public semver source (`MAJOR.MINOR.PATCH` or `-rc.N`); production PWA/Android changes on `main` require a version bump (enforced on PRs), while internal development builds, tests/tooling and documentation-only PRs do not bump it. Keep `js/constants.js` `APP_VERSION`, `package-lock.json` and Android's default `versionName` synced (`npm run version:check`), and regenerate/check the content-derived internal build id (`npm run build-id:gen` / `build-id:check`). Settings → App & support displays the running public version and internal build identifier. Production release tags are annotated `v<package.json version>` on `main` equal to `package.json`, with concise user-facing release notes, and never created/published without explicit owner approval. Never reset or decrease Android `versionCode` (commit-count sequence; highest distributed ledger in `docs/RELEASES.md`, currently 1554); keep build-only `0.0.0-main.<versionCode>` and service-worker cache revisions separate. Record every distributed build-only APK's versionCode in `docs/RELEASES.md`; GitHub Release history is not the distribution ledger. The old `v0.2.0` readiness checklist is historical; do not create `v0.2.0` or prematurely create `v1.0.0`.

## Non-negotiable engineering and product rules

- Vanilla JavaScript ES modules + plain CSS, no bundler/framework in runtime, no backend/account/cloud sync. The PWA and bundled Android WebView are the same app. A new dependency, remote service, permission or storage model needs a product/security decision.
- Data stays on the device. One `appState` in `js/state.js`; localStorage is the browser source, IndexedDB holds routes/photos, Android adds the atomic private mirror. Validate/backup before migration/import/restore; preserve data and report failures honestly. Never delete history to fix navigation or tests.
- Sex is a required profile field with exactly two canonical stored values, `male` and `female` (label **Sex**; options **Male** and **Female**). New profiles must choose it explicitly in onboarding; existing/legacy/missing/invalid values get the non-dismissible prompt on launch; Profile can change but never clear it; imports normalize legacy values to temporary unresolved `null` and resolve before continuing. Never auto-assign a value, add Other/Prefer not to say or a bypass, or bypass the gate in UI/navigation/state/validation. All sex-dependent calculations must consume the validated canonical value (`js/profile/sex.js`, schema v19).
- Semantic versioning and releases follow [`docs/versioning.md`](docs/versioning.md): OpenHybrid stays pre-1.0 on the `0.9.0` initial semantic baseline until the current approved roadmap and release-readiness gates are complete; **`v1.0.0` is reserved for that first complete, stable public GitHub release**. PATCH is bug fixes/minor refinements; MINOR is new features/significant redesigns/substantial improvements; MAJOR is reserved for generation/breaking changes (and `1.0.0` for the milestone). `package.json` `version` is the single public source (`MAJOR.MINOR.PATCH` or `-rc.N`); every production PWA or Android update increments it, enforced by the PR version-bump gate for production web/Android changes, while internal development builds, tests/tooling and docs-only PRs do not bump it. Keep checked mirrors (`js/constants.js` `APP_VERSION`, `package-lock.json`, Android default `versionName`) synced with `npm run version:check`; regenerate/check the content-derived internal build identifier with `npm run build-id:gen` / `build-id:check`. Settings → App & support displays both the running public version and internal build identifier. Production Android/GitHub tags are annotated `v<package.json version>` on main with concise user-facing notes and are never created or published without explicit owner approval; release guards support pre-1.0 and `-rc.N` versions. Never reset/decrease Android `versionCode`; keep build-only/cache IDs separate. The old `v0.2.0` readiness checklist is historical; do not create `v0.2.0` or prematurely create `v1.0.0`.
- Numeric program weeks belong to the current activation; historical weeks stay in the same `state.weeks` under archived keys. Separate routine templates, one-off and imported sessions from programs. Use stable date/session/activation identity; do not reuse slots across program runs or merge strength and multiple runs into one false record.
- One source of truth per setting, metric, target, route and catalogue. Use the existing model/formatter, including units and date attribution; put calculations in pure models and have renderers consume them. A shortcut is not a new data store. Additive schema migrations require validation, backup, merge/restore and round-trip tests and a contract update.
- Use `js/navigation/destinations.js` for routes and tap intents. Declare new destinations, parent/back and module gates there; preserve existing navigation and managed modal focus/scroll. A disabled module hides entry points, never deletes the data; a hidden optional card is merely presentation.
- Preserve offline install/launch/update; the staged production root is an allowlist. Regenerate `sw.js` via the precache generator, never hand-edit its generated list. Keep runtime resources relative, vendored and local; strict CSP, exact Android origin and bridge validation must not be relaxed. Do not publish internal docs, development files, credentials or user data.
- Sanitise imported text/URLs and interpolate only escaped text/attributes in HTML; use approved safe helpers. Do not add network analytics or remote exercise media. AGPL-3.0-only, contributions under the same licence; update `NOTICE.md` and preserved licences for approved third-party material. Leave Settings → About → source/licences accessible. Never commit fabricated secrets, real credentials, health data or unverified identifiers.

## Non-negotiable design rules

- Studio: warm paper/charcoal, teal primary action, typography-led hierarchy, flat/divider-separated content; reuse `css/tokens.css`, `js/theme/tokens.js`, feature CSS and `css/brand-consistency.css`. Do not introduce a competing palette, framework, visual language, decorative gradients or card stacks. No copying competitor code or imagery.
- Four bottom destinations (Home, Train, Progress, Plans), one primary action on each screen, quiet secondary actions, the existing push/sheet/back pattern. History is the exact record destination; Settings is the Home gear. Keep the entire Today workout reachable in-place and let current exercise/next row dominate logging.
- Do not add redundant metrics, filters, navigation, state or forms. Distinguish planned/logged/finished, estimates/measurements and no-data/zero/failed/offline. Do not label a first-ever lift a PR. Never invent training data or claim an unlogged activity.
- Accessible names, keyboard/non-gesture path, focus return, 44px targets (48px/51px primary where specified), safe-area clearance, no horizontal overflow at 320/390/412 or at 200% text. Affected screens must work in Light and Studio dark, and alternate palettes if colour changes. Preserve reduced motion and native Back. See `DESIGN_SYSTEM.md` for actual values and per-surface layouts.
- No fake demo assets, new form animation or synthetic production user data. Use `scripts/lib/synthetic-athlete.mjs` or test fixtures only for isolated verification. Rights-cleared movement media requires its own approval.

## Verification (do not change the gates to pass a task)

| Command | Requirement |
|---|---|
| `npm test`, `npm run typecheck`, `npm run smoke` | Run as local checks during work; use a focused `node --test tests/<file>` or the relevant real-browser check to debug. |
| `npm run build-id:gen` | Required after changing shipped HTML, CSS, JS, assets or notices; regenerates `js/build-info.js` (the internal build identifier). |
| `npm run precache:gen` | Required after changing shipped HTML, CSS, JS, assets or notices; review generated `sw.js`. |
| `npm run icons:gen` | Only when the vector brand source changes; generates web/Android icons from `assets/brand/icon.svg`. |
| `npm run version:check` / `npm run version:bump-check -- <base> <head>` | Syncs the public semver mirrors; the CI PR gate requires a newer public version for production PWA/Android changes and allows docs/tests/tooling without a bump. |
| `npm run verify` | Required before commit: typecheck, version/build-id mirrors, precache, workflow/theme guards, all Node tests and smoke. |
| `npm run browser:verify` | 72 real-Chromium product checks from `scripts/lib/browser-check-inventory.mjs`; run the checks covering the changed surfaces before every PR; default 3 workers, bounded per-check timeout and retry. The exact-head CI run remains the authoritative full suite. |
| `npm run preflight` | `verify` plus the full browser suite. **Required for high-risk changes:** storage/schema/migrations, offline/PWA/service-worker/precache, verification or CI infrastructure, shared UI/navigation/theme, Android/release/signing, or dependency/toolchain changes. Not required for routine docs, copy or isolated changes with focused browser coverage. |
| `npm run browser:reports -- <report…>` | CI aggregate must cover the inventory exactly once with passing results. |
| `npm run perf:baseline`, `npm run tap:map`, `npm run contrast:audit` | Use the respective extra audits for startup/offline, navigation or visual changes; many are already in the required inventory. |

Debug options for the browser runner: `-- --serial`, `-- --concurrency=N`,
`-- --timeout=N` (default 180s, bounded inventory exceptions), `-- --retries=N`
(one timeout retry by default), `-- --shard=INDEX/TOTAL`, `-- --report=PATH`.
Run an individual script with `node scripts/<script>.mjs --required`; an
unavailable Chromium must not be reported as a pass. Use the locked Node
20–22 tooling (`npm ci`). Never ignore timeouts: investigate, rerun with evidence,
and require a green final CI run. GitHub runs ONE exact-head PR verification
(static, three browser shards, Android and the `Required verification`
aggregate); branch pushes do not start a second full suite, and a newer push
cancels the superseded PR run. Documentation-only PRs skip the browser and
Android jobs only when the aggregate independently recomputes that exact diff
as docs-only; any missing, failed or disagreed classification runs the full
suite. CodeQL is the active security scan for this public repository; Semgrep
remains the fail-closed fallback if the repository is ever private again.
Cloudflare Workers builds the preview/production deployment.

Current ratcheted facts (change the owning inventory/registry first, then the
brief and applicable docs): navigation has one declared intent registry (there are 390 today);
exercises are 157 reviewed core + 5,555 metadata-only = 5,712
entries (157 core + 5,555 = 5,712). Exact toolchain, branch and production facts
are date-stamped in `HANDOFF.md`; never hardcode the drifting Node-test count in
long-lived docs.

Visual validation means opening a real rendered screenshot and inspecting it,
not just generating one. For UI tasks exercise empty/populated/error/warning,
0/1/many, long names/values, imperial/metric and large-text cases as relevant.
Check affected route/Back/focus and every modifying action. For data changes,
test migration, reload, export/import/Undo and no writes on cancel. Real Android
sensors/permission/OS alarm, install on a physical device, legal/media rights
and store publication remain human/device gates; never simulate them as done.

Work is judged by completeness and correctness. If something cannot be verified,
name the blocker, what was tested and the concrete next action. Do not claim a
pass for a check not run, or a completed feature on an unmerged branch.
