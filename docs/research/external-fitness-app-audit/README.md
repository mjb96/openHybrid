# OpenHybrid — external fitness application and source-code audit

**Audit date:** 15 December 2026 (Australia/Sydney)  
**Baseline:** `main` at `a2b0924570202bb746aabe1ab8c46335977456a4`  
**Scope:** research and design only · no production code, dependencies, CI, assets or active pull requests changed.

## Executive summary

OpenHybrid is already more rigorous and more local-first than every open source project inspected. Its one-state model, Android atomic mirror, validated import/merge/replace path, recovery gates, local-date ownership, set-shape and load-basis model, exact plate solver, TI1–TI5 training evidence, and 69-check real-browser gate (plus 402 Node test files at this baseline) are well beyond what Forge, gym-coach, gymcoach, gym-buddy, Pumpel or the newly found AI-built projects provide. The right response to this audit is not to import competitors' feature lists or architectures. It is to close a small number of specific reliability and usefulness gaps while keeping OpenHybrid's settled product direction, Studio visual system, local-first boundary and strength-first priorities intact.

The four areas where external implementations expose a real, demonstrable OpenHybrid gap are:

1. **PWA update safety during an active workout.** OpenHybrid activates a new service worker and reloads an already-controlled page immediately on `controllerchange` (`js/sw-reload.js:14-21`, `sw.js:462-464`). Forge delays the reload until an active workout ends (`forge/src/lib/update.js:3-23`), and `local-first-pwa` goes further with a waiting worker and an update banner hidden during an active session (ADR 0003, `update.svelte.ts:3-15`, `service-worker/index.ts:23-45`). This is the clearest quick, low-risk data/UX improvement.
2. **Evidence-gated progression only covers barbell work.** TI1's strict decision owner returns `null` unless the resolved catalogue exercise includes `barbell` (`js/engine.js:820-828`), so dumbbell, cable, machine and bodyweight lifts fall through to the older diagnostic path (`js/engine.js:945-1062`). That path still uses global increments, session RPE fallback and looser evidence. Forge and the newer Ischys show how equipment-aware steps and narrower evidence rules can cover all weighted work without inventing machine increments (`forge/src/engine/progression.js:7-21`, `forge/src/engine/target.js:29-48`, `ischys/frontend/src/domain/progression.ts:68-119`). OpenHybrid already has per-exercise dumbbell and machine ladders, so this extension fits its architecture.
3. **Plan JSON import is validated but silent.** `parsePlanFile` clamps sets/reps/rest/weight into range and drops orphan targets without telling the athlete (`js/programs/program-json.js:39-70`), and `handlePlanImportFile` immediately commits the plan with a single toast (`js/app.js:2787-2829`). gymcoach records every safe repair with its original value and path (`lib/schemas/program-generation-normalize.ts:1-25,140-165,243-264`), gym-coach validates AI/program plans against rules (`coach/validate.mjs:50-254`), and gym-buddy warns per adjusted/skipped entry and fingerprints duplicates (`src/logic/planExport.ts:115-229`). OpenHybrid's existing AI Coach page ("Not set up") and training-context export are a natural home for a documented, versioned external-AI workflow plus a pre-import validation report.
4. **Gym-floor recovery from time pressure and equipment substitution.** Forge offers one-action "Short on time" trims only unstarted exercises to two sets with Undo and an estimated minutes-left figure (`SessionOverview.jsx:87-91,191-209`, `engine/session.js:166-185`), while OpenHybrid still requires deleting individual sets. OpenHybrid's substitution picker filters by movement pattern and available equipment but returns the first six catalogue matches without ranking by history, muscle involvement or difficulty reasons (`js/workout/substitutions.js:51-70`); gym-buddy computes a documented similarity/difficulty score with human-readable reasons (`src/logic/alternatives.ts:68-123`), and Forge prioritises exercises the athlete has already trained (`src/lib/exercises.js:93-125`).

Two supporting data-confidence improvements are also worthwhile: exposing browser persistent-storage/quota status (already implemented independently in `local-first-pwa` and Pumpel) and adding deterministic validator/property-style test coverage around new import math. All are smaller than the gaps above.

## Ranked shortlist

| Rank | Improvement | Classification | Effort / risk | Primary finding |
| --- | --- | --- | --- | --- |
| 1 | Extend TI1-style evidence-gated progression to catalogue-confirmed weighted dumbbell/cable/machine work, with honest fallback when the gym cannot make a step; add optional per-exercise increments | ADAPT | Medium · needs training-contract approval | TI-01, TI-02 |
| 2 | Defer PWA worker activation/reload during an active workout | ADOPT | Small · low data risk | DATA-01 |
| 3 | Versioned external-AI handoff (schemas, examples, prompt) and pre-import plan validation/adjustment report with duplicate fingerprint | ADAPT | Medium | TECH-01, TECH-02 |
| 4 | Short-on-time trim of untouched exercises with exact Undo and labelled pace estimate | ADAPT | Small–medium · needs active-workout design spec | UX-01 |
| 5 | Ranked, equipment- and history-aware exercise substitutions with plain reasons | ADAPT | Small · low risk | UX-02 |

Quick wins after owner approval: DATA-01 (update gate), UX-02 (substitution ranking), DATA-02 (storage persistence status), and the pure validation/schema phase of TECH-01/TECH-02. Details and scores are in [RECOMMENDATIONS.md](RECOMMENDATIONS.md) and [IMPLEMENTATION_PROPOSALS.md](IMPLEMENTATION_PROPOSALS.md).

## Deliberately avoided

- Automatic readiness/soreness load changes, intra-set fatigue prediction, and a 70% "similar lift" first-exposure opener (gymcoach): heuristic, weakly validated, and contrary to OpenHybrid's settled "suggest, never auto-change" and evidence-gated TI1 rules.
- Forge's automatic 5% load reduction after two missed sessions, gym-buddy/RP-style feedback-driven volume auto-adjustment, and gym-coach/gymcoach user-editable coaching thresholds: OpenHybrid's conservative repeated-miss hold and explicit TI4 lighter-week preview are more defensible.
- Scriptable program DSLs (Liftosaur), generated daily workouts (BRIK), cloud accounts/sync, runtime AI calls, social/leaderboard features, ongoing workout notifications/widgets, and exercise media reuse. These conflict with settled non-goals, offline/security limits, or unresolved asset licensing.
- A storage-engine rewrite (localStorage to IndexedDB for all state): OpenHybrid already has a working mirror/import/recovery contract; avoid an architecture change for a theoretical quota concern, but expose persistence/quota status.
- Heavy autonomous-agent loops/eval harnesses from gymcoach/proof-531 or property-test dependencies not already present; adopt the *testing idea* only where it adds real coverage, not the process overhead.

## What OpenHybrid already does better

- **Durability and import trust:** one local `appState`, Android atomic private mirror with timestamp recovery, validated Merge/Replace with previous-import snapshot, route/photo preservation across Replace (V0), migration snapshot/recovery gates, corrupt copy preservation.
- **Training evidence and honesty:** TI1 strict eligibility/return-age/repeated-miss/effort rules for barbell; TI2 one coaching action; TI3 programme block review with schedule denominators and median e1RM comparisons; TI4 explicit lighter-week preview/Undo; TI5 bodyweight/strength context with no causal claims; IM3 explicit RIR/failure semantics; shape-aware PRs and first-ever baselines.
- **Set and equipment modelling:** holds, carries, reps, distance, bodyweight/assisted/banded, load basis (each/per-side/total), exact bounded plate solver with owned pair counts, dumbbell/machine ladders, adaptive warm-up ramps, rest timer identity/reconciliation and G5 native alerts with policy-safe exact-alarm fallback.
- **UI/verification:** Studio tokens/primitives, contrast audit across themes, tap audit, touch-target geometry, 200% reflow tests, synthetic athlete fixtures, deterministic browser checks, synthetic-athlete offline/installed-PWA performance baseline, Android trust-origin/bridge validation tests.
- **Privacy and independence:** no account, backend, telemetry, ads, subscription or remote AI; external AI works only by explicit user export/import.

## Navigation

| Document | Contents |
| --- | --- |
| [SOURCES.md](SOURCES.md) | Repositories, commit SHAs, dates, licences, applications inspected, discovery method and research limitations. |
| [CAPABILITY_MATRIX.md](CAPABILITY_MATRIX.md) | Capability-by-capability comparison against the OpenHybrid `main` baseline. |
| [TRAINING_INTELLIGENCE.md](TRAINING_INTELLIGENCE.md) | Independent algorithmic assessment and training findings TI-01–TI-04. |
| [UX_FINDINGS.md](UX_FINDINGS.md) | Gym-floor, programme and library findings UX-01–UX-05. |
| [DATA_RELIABILITY.md](DATA_RELIABILITY.md) | Local-first, update, persistence and Android findings DATA-01–DATA-02 and ahead/covered comparisons. |
| [TECHNICAL_FINDINGS.md](TECHNICAL_FINDINGS.md) | AI interoperability, import validation, engineering practice and programme-system findings TECH-01–TECH-06. |
| [LICENSING.md](LICENSING.md) | AGPL-3.0-only compatibility and asset/data licence assessment for every source. |
| [RECOMMENDATIONS.md](RECOMMENDATIONS.md) | Scoring methodology, ranked classification, quick wins, Codex-review items, avoid list and already-ahead list. |
| [IMPLEMENTATION_PROPOSALS.md](IMPLEMENTATION_PROPOSALS.md) | Bounded specification cards for the shortlisted work, including wireframes, acceptance criteria, tests and sequencing. |

### Research limitations in brief

`tomkis/liftcoach` and `njfulton/workout-app` returned "Repository not found"; no public source was found for the App Store apps or Recap Insights. Proprietary apps were assessed only from public store pages, help articles, landing pages and third-party write-ups, not source code. External repositories were cloned read-only and inspected statically; no external code was executed, installed or copied. Full details and exact SHAs are in [SOURCES.md](SOURCES.md).
