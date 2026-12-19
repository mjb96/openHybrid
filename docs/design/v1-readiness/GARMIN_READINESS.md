# Garmin wearable milestone — read-only review of draft PR #534

*Inspected read-only on 19 December 2026 against merged `main` `d58d3463`
(`0.21.0`). PR `#534` was not modified, rebased, checked out for edits,
merged or published. No physical Garmin or Pixel device was available; hardware
scenarios remain **NOT RUN**.*

## Snapshot of the draft PR

| Field | Observed value |
| --- | --- |
| PR | [#534](https://github.com/mjb96/openHybrid/pull/534) — *"Garmin Forerunner 255 Music — hardened + five-button Studio refinement (0.15.0)"* |
| State | **OPEN DRAFT**; `mergeable: CONFLICTING`, `mergeStateStatus: DIRTY` |
| Head branch / SHA | `opencode/garmin-wearable-milestone` / `62224072d92acc5fa6b80452f8d941fb943e3fbe` |
| Base | `main` at `53f6d2c2efec0775b56d6e801ca73a96221354eb` (`0.14.0`, 17 Dec 2026) |
| Commits | `d25f7f4b` (initial implementation), `220e74f7` (docs/PR), `b914e9d0` (hardening/UX), `62224072` (five-button refinement) |
| Size | 246 changed files, **+18,171 / −35** |
| Version on branch | **0.15.0**, internal build `b8943f005f350`; schema still v20; precache unchanged in watch-only refinement |
| CI evidence on branch | Author-reported Node/browser/JVM/APK/5 Connect IQ builds/simulator/tethered evidence on the old base (17 Dec). It does **not** cover 0.15–0.21 changes and is not exact-head evidence for merging today. |
| Merge conflicts against current `main` | **12 content conflicts** via `git merge-tree --write-tree origin/main 62224072`: `AGENTS.md`, `HANDOFF.md`, `NOTICE.md`, `docs/IMPROVEMENT_ROADMAP.md`, `docs/ROADMAP_ARCHIVE.md`, `js/app.js`, `js/build-info.js`, `js/constants.js`, `js/state/import-validate.js`, `package-lock.json`, `package.json`, `sw.js` |
| Hardware / store | **Scenarios A–F NOT RUN**; no Connect IQ Store signing/submission/listing; no production merge/tag/APK release |

## What the draft contains (inspected via git objects/docs)

1. **Connect IQ watch app** (`garmin/connectiq/`): Monkey C, target
   **Forerunner 255 Music (`fr255m`) only**, Communications + Fit permissions;
   phone-optional cached plan logging, RIR 0–4/unrated, rest timer with
   persisted deadline, edit/skip/restore/undo/substitution, optional Garmin
   `Strength Training` ActivityRecording with lap per logged set and heart-rate
   sampling, explicit finish/discard; refined 260×260 round MIP Studio UI with
   five-button model (LIGHT system-owned; SELECT confirm/log; BACK safe
   back/menu; UP/DOWN adjust; hold-UP menu; edit hold-repeat).
2. **Phone sync/protocol v2** (`js/garmin/{constants,state,protocol,cache,sync,bridge,status,settings-ui}.js`): additive
   bounded `appState.garmin` ledger (outbox, receipts, conflicts, plan history,
   doneChunk transfers), durable chunked completion reassembly, exactly-once
   History import through existing owners, cache/config content-key revision
   reconciliation, persistence-gated ack/rollback, stale/duplicate protection,
   explicit conflict resolution as separate entry.
3. **Android bridge** (`GarminBridge.kt`, `GarminSafe.kt`, `BridgeSafe.kt`):
   official Garmin Connect IQ Companion App SDK **2.4.0** behind fixed-method
   trusted-origin `HybridGarminBridge`, outbound allowlist/type/depth/size and
   inbound bounded encoding, callback escaping; no new Bluetooth permission,
   background service, backend or account. Browser intentionally reports
   unsupported; FIT import remains available beside it.
4. **Settings → Watches** extension in existing Settings page: status card,
   device selection, cached plans, Start on watch, live rest controls with
   current exercise, conflicts, watch preferences, setup/troubleshooting.
5. **Hardware-test package (local only, outside git):** debug Android APK
   with `.hardwaretest` application id beside production package (versionCode
   1556, versionName `0.0.0-main.1556-hardwaretest`, version `0.15.0`), and
   `OpenHybrid-0.15.0-fr255m.prg` sideload build + checksums + procedure;
   not distributed/release-ledger entries.
6. **Documentation/evidence:** `docs/garmin/REQUIREMENTS.md` (G1–G12),
   `ARCHITECTURE.md`, `BUTTON_MODEL.md`, `RESEARCH_MATRIX.md`,
   `SCORECARD.md`, `HARDWARE_TESTING.md`, `evidence/README.md` and captures:
   44 simulator states, 11 stress captures, 16 button-journey captures + log,
   before/after galleries, real-browser Settings captures, tethered chunked
   phone round-trip; synthetic HR/simulator/button events explicitly labelled
   not physical-device proof.
7. **Licensing/notices:** official Garmin Companion SDK 2.4.0 is **not open
   source** (Garmin SDK/Application Developer terms, fetched at build time);
   original Connect IQ watch source; Roboto-derived bitmap fonts Apache-2.0
   with preserved licence; test-only Apache-2.0 `ciq_rig` codec not shipped.
   Whether AGPL-3.0-only distribution beside the proprietary Garmin SDK needs
   explicit additional permission/decision remains an **owner/legal decision**
   (same class as existing closed platform code in APK, but Garmin terms and
   store distribution must be reviewed before merge/release).

## Requirement scorecard (G1–G12) — as evidenced on the old branch

| ID | Requirement | Branch status | Review assessment on current `main` |
| --- | --- | --- | --- |
| G1 | Phone-optional watch app core on FR255M | DONE in simulator; **HARDWARE-GATED** | Strong automated/simulator design; must be rebuilt and re-run after any rebase; hardware NOT RUN. |
| G2 | Cached plan selection from OpenHybrid owners | DONE (automated) | Watch sync/cache owner must reconcile with 0.15–0.21 logger/routine/plan changes (`app.js`, snapshots, prescriptions, v0.21 activity imports). |
| G3 | One-press set logging and correct set semantics | DONE simulator/protocol; **HARDWARE-GATED** | Semantics align conceptually with WLC-05/10/18/19; must cover final main set/effort/load models and no stale target assumptions. |
| G4 | Rest timer/navigation/completion safety | DONE simulator; **HARDWARE-GATED** | Persisted deadline/transactional writes good; conflict with G5 native rest alerts/Android notification owner and v0.21 lifecycle needs integration checks. |
| G5 | Optional Garmin activity + HR | DONE simulator (synthetic HR 80); **HARDWARE-GATED** | Real sensor/Garmin Connect save not verified. **New duplicate-activity risk with v0.21 FIT import**: watch records Garmin Strength activity and phone also imports that FIT → two strength History/activity representations unless policy exists (see below). |
| G6 | Durable offline sync, bounded completion transfer, exactly-once History import | DONE (Node/service/simulator/tethered) | Needs integration with schema v21/active session/progress/activity titles/FIT recordings; `import-validate.js` conflict confirms normalizer merge required; add exact-once FIT-import conflict policy. |
| G7 | Official Android Companion SDK bridge/trust boundary | DONE JVM + APK compile; **HARDWARE-GATED SDK runtime** | Must roll forward from 0.15.0 Android/bridge code onto 0.21.0 Gradle/Android sources; verify no regressions in existing file/share bridge, security and Android CI. |
| G8 | Studio Settings management + browser clarity | DONE on old branch | Watches page changed in 0.21.0 (FIT import + Settings directory); merge conflicts/semantic integration needed, re-capture 320/390/200% Light/dark. |
| G9 | Research/architecture/evidence/scorecard | DONE docs+evidence; hardware scorecard pending | Research is dated 17 Dec 2026 and qualitative; refresh sources/counts, AGENTS intent counts (branch 402 vs current 411), browser inventory (branch old vs current 76), version/build/precache. |
| G10 | Physical-device package and hardware procedure (Scenarios A–F) | **PARTIAL** — package/procedure exist locally; **A–F NOT RUN** | Blocker: build artifacts are based on stale 0.15.0 tree; regenerate package from reconciled head after approval; run Pixel 8 Pro + FR255M scenarios with fictional/low-stakes data; record results/evidence. |
| G11 | Production hardening across storage/durability/limits/cache/temp files | DONE automated/simulator/tethered; **HARDWARE-GATED real timing** | Valuable hardening; needs re-run on final main and hardware suspension/timing/failure checks. |
| G12 | Premium watch refinement + five-button interaction model | DONE simulator/44 states; **HARDWARE-GATED feel/daylight** | Simulator-only button events; real hold timing/wet-hand/daylight validation required. |

## Blocking gaps and risks

1. **Stale branch / rebase required.** Six releases of product change
   (0.15–0.21) postdate the base, including mandatory Sex/versioning, Studio
   polish, WLC schema v20/calculations, Adaptive/PTI, Progress 2.0, Share
   Studio, schema v21/activity titles/FIT import/IndexedDB v4/envelope v4.
   Twelve content conflicts are only the visible tip; semantic conflicts in
   `app.js` routing/import flows, `settings.js`/registry, `js/state.js`,
   import validation/merge, precache/build-id, package version, docs and
   browser inventory must be reconciled deliberately.
2. **Version/release hygiene.** Branch is still `0.15.0`; merging requires a
   new public semver over `0.21.0` (likely MINOR because new feature/platform
   surface and Android/web changes, owner-approved), synced mirrors, regenerated
   build identifier and precache, and updated `docs/RELEASES.md`/version guard
   expectations. No APK/AAB was produced for current main; no release ledger
   entry for the hardware-test debug package (intentionally local-only).
3. **No physical hardware evidence.** Scenarios A–F (fresh offline link, full
   session, disconnect/reconnect, both-device restarts, phone/watch conflict,
   routine/duplicate/activity/HR/storage/reinstall) are **NOT RUN**. Simulator
   HR 80, injected storage failures, button `KeyEvent` objects and mock browser
   bridge are not device acceptance. Real Garmin Connect Mobile binding,
   Bluetooth timing, suspension/kill behavior (mid-workout FIT reattach
   limitation is documented), battery and button feel remain unknown.
4. **Connect IQ distribution not done.** No developer-key-signed production
   `.iq` store submission, listing, screenshots/privacy policy, review or
   versioned store release. Watch sideload is a developer path; ordinary users
   would need store distribution or explicit sideload instructions.
5. **SDK licensing / AGPL decision.** Garmin Companion SDK 2.4.0 is proprietary;
   shipping it in Android builds and/or distributing a Connect IQ store app
   requires owner/legal confirmation of Garmin terms and AGPL compatibility/
   notices. Do not merge on assumptions.
6. **Duplicate Garmin activity vs v0.21 FIT import.** With G5 enabled, the
   watch records a Garmin `Strength Training` FIT activity. `0.21.0` can import
   Garmin FIT files (manual attach/enrich/detach) and create standalone
   strength/other activities. If both are used, a user could end up with the
   watch-synced strength History row plus an imported F45/strength FIT row (or
   double enrichment) unless there is an explicit duplicate/attach policy.
   The current PR docs predate `0.21.0` FIT import; this requires a product
   decision and tests (e.g., detect already-synced watch activity, attach
   recording to the synced session, or clearly warn/deduplicate). This is not a
   blocker to keeping FIT import and watch sync as complementary features, but
   it is a required specification item before merge.
7. **Rest/notification ownership collision risk.** G5 closed-app rest alerts
   (`AlarmManager`/notifications) exist on main; the watch also owns persisted
   rest and can initiate/control rests. Need a single ownership contract for
   which device schedules Android alerts/notifications while a Garmin rest runs,
   including app killed/process restart, to avoid duplicate buzzes/stale alarms.
8. **Hardware-test package rebuild.** The local `.hardwaretest` APK and `.prg`
   were built from the 0.15.0-tree; do not use them to approve merging onto
   0.21.0. Rebuild from the reconciled candidate (debug-signed, separate
   application id) and rerun A–F on hardware.
9. **Testing scope on final head.** Add/register the Garmin browser check in
   the current 76-check owner inventory, update affected tests for schema
   v21/activity maps and v0.21 import flows, run full `npm run preflight`,
   Android unit/lint/debug build, Connect IQ builds for every claimed target
   and exact-head CI. The old branch's 37 Garmin tests are not sufficient
   evidence after rebase.
10. **Docs/truth drift.** `AGENTS.md`, roadmap/handoff, NOTICE and docs counts
    in the draft reflect 17 Dec; current review reconciliation must be merged
    with the branch rather than overwritten.

## Readiness verdict

**NOT READY to merge or release.** The draft is a substantial, unusually
well-documented and hardened implementation with strong automated/simulator/JVM
evidence on its old base, but it is not mergeable today: conflicts/stale
version, integration gaps with 0.21.0 FIT import/activity streams, unverified
physical hardware, missing store distribution and open SDK/licence decisions.

Recommended disposition: keep PR `#534` **draft/read-only** while core
`v1.0.0` reliability work proceeds unless the owner explicitly prioritises
Garmin. If Garmin is in `v1.0.0` scope, schedule a dedicated bounded
reconciliation milestone (see [RECOMMENDED_ROADMAP.md](RECOMMENDED_ROADMAP.md))
covering rebase/merge conflicts, version/build/precache/docs, duplicate FIT and
rest-ownership policies, full gates on exact head, physical A–F evidence and
store/licence approval. If Garmin is not in `v1.0.0` scope, state that
explicitly in `RELEASE_CRITERIA.md` so the blocker does not silently gate the
core PWA release.

## What was not done here

- PR `#534` was not edited, rebased, reviewed inline, merged or run; no branch
  checkout or build was performed.
- No physical device, Garmin Connect account, Connect IQ store account, real
  FIT/health data, signing key or store asset was created or used.
- No claim from the PR's simulator/scorecard evidence is upgraded to physical
  Garmin acceptance; synthetic HR 80 and mock bridge remain labelled synthetic.
