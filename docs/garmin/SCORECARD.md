# Garmin strength experience scorecard (research baseline)

**Date:** 17 December 2026. **Scale:** 1–5 qualitative research score (5 =
strongest observed/likely for this use case). These are **not** empirical
benchmarks or current marketing claims about competitors; public listings and
manuals change. Scores for OpenHybrid reflect the implementation on this branch
plus its hardening tests/simulator/browser evidence, with physical hardware
still pending (see Hardware column). Revisit after owner Scenarios A–F. The
17 December hardening/UX pass and the follow-up button-model/visual
refinement did not change the qualitative scores below; they replaced weak
failure-path assumptions with tested behavior and refined the watch surface
(chord-safe rounded selection, rest ring/notice semantics, logged correction,
ready paging, hold-UP/repeat model) to match the Studio criteria already
scored.

| Criterion | OpenHybrid (this branch) | Garmin native Strength | Hevy Apple Watch | Strong Apple Watch / Live Sync | CIQ Store gym loggers (range) |
|---|---|---|---|---|---|
| Phone-optional logging | **5** — cached plan + logging/RIR/rest/navigation fully on watch; phone never blocks sets | **5** — native Strength runs on watch; sets/rest local | **4** — watch workouts work on watch; setup/plan choice often phone-centric | **4** — watch logging and sync available; feature depth varies by watch platform | **4** — most support watch-only logging; plan/offline depth varies widely |
| Cached plan selection offline | **5** — today + upcoming + routines + recent/favourite exercises cached with content hashes/snapshot history; stale plans labelled and old-plan completions attributed honestly | **4** — scheduled workouts can be available on watch; detailed plan authoring is phone/Garmin Connect-centric | **3** — routines available to watch app, but requires companion app setup/accounts | **3** — routines sync to watch; offline plan browsing limited | **3** — varies; many focus on ad-hoc logging over OpenHybrid-style programme fidelity |
| Set semantics (RIR, types, bodyweight/time/distance, basis, corrections) | **5** — explicit unrated vs RIR 0, 0.5-step RIR 0–4, warm-up/drop/failure, weighted/bodyweight/assisted/banded, each/total/per-side, add/skip/correct/undo/restore/substitute/overview with last-set-focused correction list and superset labels; shared limits keep every legitimate result importable | **3** — native Strength covers sets/reps/weight/rest; RIR and nuanced load modes are narrower than OpenHybrid's model | **5** — strong logging depth incl. RIR/types on supported watches | **4** — solid logging/rest/set types; depth varies by platform | **2–4** — broad variance; some have advanced logging, many do not model OpenHybrid's full semantics |
| Rest timer reliability and controls | **5** — absolute persisted deadline, bright rest ring with LAST/NEXT rows + HR, amber ≤10 s warning, vibrate/warning prefs, Rate/Correct/Undo in rest Menu, optional phone ±15 s/skip with single watch-owned countdown, transactional persistence and cache refresh safety | **4** — rest timer on watch; limited remote phone control | **4** — rest notifications/timers with watch app | **4** — rest timer and haptics | **2–4** — some only basic timers or no persisted deadline/remote controls |
| Sync durability and conflict safety | **5** — durable outbox/receipt ledger, persistence-gated ack with rollback, bounded chunked completion/reassembly, cache/config reconciliation across reinstall/backup/watch replacement, plan-snapshot attribution, monotonic revs, duplicate/stale rejection, conflicts preserved + explicit separate import, failure-injection and tethered idempotency evidence | **5** — Garmin's first-party ecosystem sync is deeply integrated (historical workout sync is mature) | **4** — mature cloud sync generally handles cross-device updates, but offline conflict semantics are not user-exposed the same way | **4** — Live Sync is established; conflict handling is not an explicit user choice | **1–3** — many fail/queue silently or overwrite; few expose durable offline conflict resolution |
| Garmin activity delivery | **4 (code/simulator verified; hardware pending)** — optional Strength Training FIT activity with lap per logged set; honest saved/not saved status; mid-kill caveat | **5** — first-party Garmin Connect activity/metrics integration | **2** — primarily app ecosystem; Garmin watch access is limited compared with Apple Watch | **2–3** — strong Apple Watch integration; Garmin watch coverage not equivalent | **3–4** — CIQ FitnessRecording apps can write activities, but quality/validation varies |
| Setup friction, privacy and openness | **4** — official Garmin Connect Mobile required (no way around); no account/backend/new Bluetooth permission; AGPL source; browser clearly unsupported; Garmin Sync setup takes a few steps | **5** — preinstalled and first-party | **3** — requires Hevy account/cloud and Garmin access path is indirect | **3** — account/cloud subscription orientation | **2–4** — varies; many require accounts/subscriptions; CIQ sideload/store friction |
| Verification and evidence transparency | **5** — protocol/sync/hardening/button-model unit tests, storage-failure simulator states, real-browser Settings check, 44 simulator states + 11 stress/superset/paging captures + 16 button-journey captures with delegate log + before/after galleries, tethered chunked exactly-once proof, Android JVM tests/compile; physical Scenarios A–F still pending and stated as blocked | **5** — mature first-party QA at scale (not independently verifiable here) | **5** — mature cross-platform QA at scale (not independently verifiable here) | **5** — mature QA at scale (not independently verifiable here) | **1–3** — mostly listing claims; little public protocol/offline evidence |
| **Illustrative average (all criteria)** | **4.75** | **4.5** | **3.75** | **3.6** | **2.3–3.8** |

## Reading the scorecard honestly

- **OpenHybrid's differentiators** are not claims that Garmin/Hevy/Strong are
  bad: they are *open-source local-only ownership*, *rich set semantics*
  (load modes/basis/RIR 0 vs unrated), *explicit offline conflict resolution*,
  *durable failure-path proof* (persistence-gated ack, chunked completion,
  storage rollback), *a five-button interaction model that preserves native
  Garmin navigation while protecting set logging*, and *cache negotiation that
  avoids unsolicited transfers*.
- **Garmin first-party Strength** wins on zero-setup ecology and guaranteed
  Garmin Connect integration; OpenHybrid cannot match that distribution story
  and does not try to replace Garmin Connect.
- OpenHybrid's **Garmin activity delivery, real HR, sensor/battery/button feel,
  and real Garmin Connect Mobile binding** are **hardware-gated** until
  Scenarios A–F pass on the Pixel 8 Pro + Forerunner 255 Music. The scorecard
  must be revisited (and any claim narrowed) after that test.
- Hevy/Strong scores reflect public product listings/help pages for their own
  supported watches; they are not scored on Garmin CIQ native integration.
- CIQ Store apps were assessed as a category from public listings, not
  individually benchmarked; no code/assets/designs were copied from any of them.

## What would change the scores after hardware tests

| Possible hardware result | Score adjustment |
|---|---|
| Garmin Connect activity appears with accurate laps/duration and saved status | Confirm OpenHybrid Garmin activity at 5; remove the pending caveat |
| Real HR sampling is unreliable or slow to become fresh | Lower HR-related experience note; keep logging unaffected (already non-blocking) |
| Watch app kill always loses FIT session but log resumes | Keep activity score at 4 and document clearly; consider a future recovery improvement |
| Setup still requires confusing Google Play/Maven prompts | Lower setup friction to 3 unless docs/troubleshooting resolve it |
| A channel bug blocks transfer under real BLE timing | Fix sync timing or lower sync durability until reproduced and covered |
