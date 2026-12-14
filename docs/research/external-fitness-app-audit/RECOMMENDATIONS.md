# Recommendations and prioritisation

**Baseline:** OpenHybrid `main` `a2b0924570202bb746aabe1ab8c46335977456a4`.  
Everything here is a proposal for owner/Codex decision. **No finding is authorised for implementation by this audit.** No production code, dependency, workflow, data or active PR has been changed.

## 1. Scoring methodology

Each proposed improvement is scored **1–5** on nine criteria. All scores are oriented so **5 is always more favourable**:

| Criterion | 1 | 3 | 5 |
| --- | --- | --- | --- |
| Athlete value | Marginal/narrow | Useful for some athletes | High value across the product's core users |
| Frequency of benefit | Rare/one-off | Occasional | Every session/week |
| Training effectiveness | Cosmetic/no training effect | Indirect accuracy/trust improvement | Materially improves training decisions or adherence |
| UX improvement | Neutral/clunkier | Noticeable but modest | Removes a major friction or failure |
| Architectural compatibility | Requires a new architecture/dependency | Fits with several owner changes | Fits existing modules/owners directly |
| Implementation effort *(reverse-coded)* | Multi-sprint/large | Medium slice | Small isolated slice |
| Technical and regression risk *(reverse-coded)* | High/complex | Moderate | Very low/read-only/well covered |
| Data-integrity risk *(reverse-coded)* | High risk of data loss/corruption | Moderate, requires careful tests/migration | Very low/no data mutation |
| Confidence in supporting evidence | Marketing claim/anecdote | Some source or public documentation | Direct source + tests + independent corroboration |

Total is shown as **/45** and also as an average for readability. Scores are a transparent aid to judgement, not arithmetic truth: a low-effort quick win can total higher than a deeper training improvement even when the latter matters more to the product's promise. Priority tiers therefore weigh athlete value, frequency, training effectiveness and strategic fit *over* raw total. The evidence and reasoning for each score are in the linked findings.

## 2. Ranked shortlist

| Rank | Proposal / findings | AV | FB | TE | UX | AC | IE | TR | DR | EC | Total | Classification | Priority |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 1 | **P3** Evidence-gated progression for all weighted equipment + optional per-exercise increment (TI-01, TI-02) | 5 | 5 | 5 | 3 | 4 | 2 | 3 | 4 | 4 | **35** | ADAPT | **Highest training value; needs Codex/owner training-contract decision** |
| 2 | **P1** Deferred PWA worker activation/reload during an active workout (DATA-01) | 4 | 2 | 2 | 5 | 5 | 4 | 4 | 4 | 5 | **35** | ADOPT (clean-room) | **Highest quick-win safety value; can start after approval** |
| 3 | **P2** Plan import validation/adjustment report + versioned external-AI schema/prompt handoff (TECH-01, TECH-02) | 4 | 3 | 3 | 4 | 4 | 3 | 4 | 4 | 5 | **34** | ADAPT | **High; combines data integrity and AI interoperability** |
| 4 | **P4** Short-on-time trim with exact Undo and labelled pace estimate (UX-01) | 4 | 3 | 2 | 5 | 5 | 3 | 4 | 4 | 4 | **34** | ADAPT | **High gym-floor value; needs active-workout design spec** |
| 5 | **P5** Ranked equipment/history-aware exercise substitutions with plain reasons (UX-02) | 3 | 3 | 2 | 4 | 5 | 5 | 5 | 5 | 4 | **36** | ADAPT | **High quick-win value despite lower absolute impact** |
| 6 | **P6** Browser persistent-storage and approximate quota status (DATA-02) | 3 | 2 | 1 | 2 | 5 | 5 | 5 | 4 | 4 | **31** | ADAPT | **Medium quick win; pairs with backup truth** |

### Why rank P3 first if P5 totals higher

Raw totals reward safe, small work. P3 affects the next prescribed weight for most exercises performed in a gym (dumbbell/cable/machine work) and fixes a known inconsistency between the strict barbell path and the legacy path. That is the core product promise — trustworthy training intelligence — and it benefits athletes every session. P1 is prioritised immediately behind it as the best low-risk safety fix. P5/P6 remain excellent quick wins but cannot change training decisions.

### Deferred findings (not shortlisted)

| Finding | Why not now | Revisit trigger |
| --- | --- | --- |
| UX-03 Explicit skip semantics and fixed reasons | Additive stored semantics + completion-policy changes; needs owner design/schema contract. | Owner prioritises skip/effort review; completion-policy spec ready. |
| UX-04 Late-finish duration honesty | Requires per-set/session timestamp metadata, migration/import/merge/export changes and UX choice (suggest vs cap). | A future duration/effort analytics slice; real data shows inflated durations matter. |
| UX-05 Duplicate exercise merge | Very high data-integrity risk because state is name-keyed; catalogue aliases already prevent most duplicates. | Imported-data diagnostics show real duplicate burden; separate identity design approved. |
| TECH-03 Editable coaching rules document | Conflicts with settled opinionated defaults, simplicity and evidence governance. | Not planned; only schema-validation ideas are adopted. |
| TECH-06 openweight adapter / agent loops | openweight is pre-1.0 alpha/lossy; agent loops add overhead without solving an OpenHybrid gap. | openweight reaches stable 1.0 with migration tooling and user demand exists. |
| Storage engine rewrite (localStorage → IndexedDB for appState) | Existing architecture has mirror/recovery/import safety; migration risk outweighs theoretical quota benefit. | Repeated real quota failures on supported browsers after DATA-02 status is visible. |

## 3. Quick wins suitable for implementation after approval

These are bounded, low-risk slices that Flash can execute once owner/Codex approve the spec:

1. **P1 / DATA-01 Deferred update reload during active workout.** Smallest safety fix; touches `js/sw-reload.js` + one app-state signal/finish/abandon hooks + tests; ensure `npm run precache:gen` and full `npm run preflight` (PWA/offline/precache high-risk).
2. **P5 / UX-02 Ranked substitution model and picker reasons.** Pure `js/workout/substitutions.js` + picker labels + tests; no schema/data change; one focused browser check (`exercise-picker`) and accessibility/200% check.
3. **P6 / DATA-02 Browser persistence/quota status.** Feature-detected adapter + one Data & backup group row; no schema change; tests with mocked `navigator.storage`; small Studio/Data-centre approval for copy/layout.
4. **P2a Documentation/schema/example + pure import report model.** Write versioned JSON Schema docs/examples/prompt and change plan parser to return `{plan, adjustments, warnings}` with tests; the UI preview sheet can follow as a separate bounded step (P2b) after design review. Does not ship runtime AI/network.
5. **TECH-04 targeted invariant/fixture tests** alongside the above (no new dependency).
6. **Small model-only part of P3b (optional increment field)** if P3 is approved: pure parsing/round-trip/pruning tests first; the editor control is UI work requiring design spec.

## 4. Substantial or cross-cutting items requiring independent Codex review

- **P3 / TI-01 + TI-02** — changes the shared training-intelligence contract eligibility and expands strict suggestions from barbell to other equipment, adds optional per-exercise increment to prescription/plan format/editor/export. Requires owner/Codex decisions on which equipment classes qualify, how machine/cable identity/basis uncertainty is handled, copy for "no step" gates, and regression review across TI1/TI2/recap/Home/Progress.
- **P2b plan-import preview sheet** — Plans surface/Studio UI; needs a visual spec and owner approval for copy/rows; validate no state write on Cancel and duplicate warning UX.
- **P4 / UX-01 trim action** — active-workout surface/placement and copy; must fit V7/Studio active workout patterns; needs design spec, exact Undo semantics and completion/review tests.
- **UX-03 skip semantics** — completion policy, stored fields, import/export/merge, analytics/coaching (requires design and data-contract review).
- **UX-04 duration timestamp** — additive schema/migration/back-end mirror/import merge/export tests.
- **UX-05 duplicate merge / storage engine / generic %1RM/TM builder / scripting DSL / media** — architectural/product decisions; not authorised.

## 5. Approaches deliberately avoided (with reasons)

| Approach | Source(s) | Reason |
| --- | --- | --- |
| Automatic readiness/soreness load hold/10% drop and intra-set fatigue prediction | gymcoach `lib/progression.ts`, `lib/intra-set-autoregulation.ts` | Heuristic thresholds/coefficients not validated; adds false precision and conflicts with "suggest, never auto-change"; RIR is already used conservatively as a hold guard in TI1. |
| First-exposure 70% opener from similar lift | gym-coach `app/js/engine.js:99-116` | Different movement cannot give a reliable load; the project's own return-to-training comments acknowledge this; safer blank/previous-values baseline exists. |
| Automatic 5% deload after two missed sessions; readiness/streak-based deload triggers; pump/soreness-driven volume auto-adjustment | Forge `progression.js`; gymcoach `deload.ts`; gym-buddy `deload.ts`; RP Hypertrophy | Too aggressive/opaque; OpenHybrid TI1 repeated-miss hold + TI4 explicit evidence-gated preview/Undo is more defensible. |
| Complex return-to-training load calibration | gymcoach `lib/return-to-training.ts` | Unvalidated windows/fractions + Epley stacking; OpenHybrid's >21-day reference-only return is simpler and honest. |
| Full user-editable rules JSON with version history | gym-coach | Conflicts with polished, opinionated defaults and adds configuration/support burden; validation/oracle technique can be borrowed for import schemas only. |
| Scriptable programme DSL | Liftosaur (Liftoscript) | High complexity/authoring safety/test burden; OpenHybrid's bounded progression styles/specialized models cover current needs. |
| Auto-generated daily workouts/timeboxes/streak challenges/crew | BRIK | New workflow and challenges conflict with plan-first daily loop/non-goals; privacy label shows diagnostics/usage collection; marketing metrics unverified. |
| Runtime AI, accounts, cloud sync, MCP servers, remote exercise media | gymcoach, gym-coach, openGym, Pumpel Drive backup, BRIK, Recap Insights | Violates settled privacy/local-first/no-network/no-account non-goals; external AI handoff remains user-controlled files. |
| Ongoing workout notification/Live Activity/widgets/watch expansion | Ischys, proof-531, Liftosaur/Hevy/Strong | New native surface/permissions/Play policy/device verification; product non-goal without owner approval; G5 already handles rest alerts. |
| `USE_EXACT_ALARM` Android permission | gym-buddy `app.json`; `restNotification.ts:24-33` | Play-policy restricted; OpenHybrid deliberately uses `SCHEDULE_EXACT_ALARM` + documented fallback. |
| Automatic exercise/library merge/import or bulk library override | Ischys, gym-buddy | High identity/history risk; catalogue aliases already handle common duplicates; catalogue is curated. |
| Heavy autonomous agent loops/evals/property dependencies | gymcoach, proof-531 | OpenHybrid's exact-head CI/acceptance workflow is stronger/appropriate; avoid bureaucracy and new dependencies. |
| Copying exercise media or UI from competitors | Forge/gymcoach/gym-buddy/wger/openGym | Licensing/provenance unresolved; OpenHybrid ships reviewed written guidance by product decision. |

## 6. Where OpenHybrid is already ahead (preserve)

1. **Local-first durability and recovery:** single-state model + Android atomic mirror + validated import/merge/replace + previous-import snapshot + route/photo preservation across Replace + migration snapshots/recovery gates (see `HANDOFF.md`, `js/state/*`, `tests/state_migrations.test.js`, `tests/import_roundtrip.test.js`, V0 delivery). External repos either lack merge/recovery, rely on server sync, or store a simpler single localStorage blob.
2. **Training evidence discipline:** TI1–TI5, IM3, `js/strength/e1rm.js` bounds and shape-aware PRs; external apps use simpler double progression, uncapped Epley, auto-deload heuristics or opaque scores. TI3 block review's denominators/uncertainty and TI4 preview/Undo are especially strong.
3. **Set/equipment model:** holds, carries, distance, bodyweight/assisted/banded roles, load basis, exact bounded plate solver with owned pair counts, warm-up ramp, machine/dumbbell ladders, superset/circuit rest identity and reconciliation. No sampled repo matches this breadth.
4. **Android policy/security:** trusted origin, bounded bridge payloads, app-private mirror, exact-alarm fallback without Play-restricted `USE_EXACT_ALARM`, stale-alarm boundary, boot/resume reconciliation, read-only Health Connect field contract, JVM tests. External native apps ask for broader permissions/cloud/health write access.
5. **Verification/accessibility/design system:** Studio tokens/primitives, contrast/touch/tap/theme audits, 320/200% reflow and keyboard/Back restoration, synthetic-athlete browser checks, generated precache/allowlist and installed-upgrade harness. Several AI-built projects (Pumpel, Training Sheet) have no tests or depend on remote fonts/localStorage-only; gymcoach's autonomous loop is impressive process engineering but heavier than needed here.
6. **Plan editor completeness:** projected muscle credits already exist inside the Programme editor using the same `liftTarget` resolver (`js/program_builder.js:492-525`), contrary to the initial research hypothesis; no new volume-preview feature is recommended.

## 7. Recommended bounded implementation sequence

| Step | Slice | Findings | Why this order | Gate |
| --- | --- | --- | --- | --- |
| 0 | Owner/Codex approval + design specs | P3 training contract; P2b/P4 surface specs; P1 isolated spec | No implementation without authorized scope/spec (AGENTS.md). | Approved specs/owner authorisation. |
| 1 | Deferred PWA update gate | DATA-01 | Low effort, protects active workouts immediately; independent of training/UI work. | `npm run verify`, precache, installed-PWA upgrade + targeted browser, **full preflight** due PWA/offline high-risk. |
| 2 | Plan import report + AI schema/prompt docs | TECH-01, TECH-02 | Pure model/docs first; UI preview sheet next; low data risk; enables external AI safely. | Node/unit round-trip/invalid corpus; docs schema tests; plans-json browser; precache only if shipped UI copy/asset changes. |
| 3 | Progression coverage + optional per-exercise increment | TI-01, TI-02 | Highest athlete/training value; larger evidence/contract surface, so start after approval and rigorous model tests. | Pure engine/equipment/import tests; progression evidence + plan editor + finish/home browser checks; likely full preflight/Codex review. |
| 4 | Short-on-time trim + pace | UX-01 | High gym-floor value; do not disturb V7 Home/Train; active-workout spec first. | Set-plan/completion/Undo unit tests; active-workout/rest/finish browser checks; 320/200%/light/dark. |
| 5 | Quick wins: substitute ranking + storage persistence status (+ supporting invariant tests) | UX-02, DATA-02, TECH-04 | Small independent wins after core slices; can be parallel if separate owner surfaces. | Focused unit/browser checks; Settings/Data & backup + picker checks. |
| Later (only if approved) | Skip semantics / late-finish duration / merge duplicates / openweight adapter | UX-03, UX-04, UX-05, TECH-06 | Schema/identity/design risk; need separate owner decisions. | Per spec; full preflight/high-risk review. |

**Single highest-value improvement to prioritise next:** **P3 — extend TI1's evidence-gated progression to catalogue-confirmed weighted dumbbell/cable/machine work and add optional per-exercise increments.** It directly improves the target most athletes see every session, closes the barbell-vs-everything-else inconsistency without weakening OpenHybrid's evidence standards, reuses existing equipment-profile ladders and prescription sidecars, and requires no new route/dependency/network. Because it changes the shared training contract, it needs Codex/owner approval before implementation; once approved, P1 (update gate) is the best immediate low-risk slice to ship alongside or first.
