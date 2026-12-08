# Cycle 3 capability review

Targeted source review against the approved application baseline `1ce773fc04056b57afb70083dc502d0299912d5a` and first design revision `aa08f60b7ebd3a4ed834154f8788db55d23d9baf`. The owner authorised capability proposals. Individual scope, design and implementation await approval. See the [application audit](audit.md) for the earlier browser evidence.

## What an experienced athlete should be able to do

| Feature | Everyday value and current limitation | Mature outcome for 1.0 |
| --- | --- | --- |
| Home | Today makes planned work easy to start. Moving a workout already works for eligible free dates. Train can require a second Start action and presents the same decision differently. | Start, resume, review or move the exact workout from the relevant context and see the entire prescription. [C3](#c3--one-decision-from-today-to-train) |
| Train | Previous values, set entry, rest and receipts are core. Effort is in set options. Previous fill and substitution need stronger shape and identity boundaries. | Preserve what was performed and make optional rating available during rest. [C1](#c1--protect-performed-sets-during-swaps-and-fills) · [C4](#c4--rate-a-set-during-rest) |
| Progress | Trends and evidence lists give a useful overview. The athlete can open exact records one by one. The summary comparison does not let them choose two exact exercise occurrences. | Select two sessions and inspect their working sets together with explicit comparability. Fix Progress reflow under large text. [C9](#c9--compare-two-exact-exercise-performances) · [V9a](implementation.md#athlete-journeys) |
| Plans and routines | Copy day, copy previous week and apply an all-weeks shape reduce setup. A single change across just a few upcoming weeks requires repeating the edit. | Preview and apply a limited future block change. Preserve the distinct purposes of programmes, routines and History Repeat. [C8](#c8--apply-a-weekly-target-to-selected-future-weeks) |
| Exercise management | The library, aliases, favourites and equipment-filtered substitutes are useful in the gym. The profile behind a shortlist is out of context. Substitution can move logged sets under the replacement identity. | Choose the real equipment from the workout and keep performed work attached to the right exercise. [C1](#c1--protect-performed-sets-during-swaps-and-fills) · [C5](#c5--choose-equipment-from-the-session) |
| History | Exact activity detail, edit, Repeat and Save as routine are valuable. The current edit path preserves the date even when the original manual entry was misdated. | Use exact records for comparison and consider bounded correction of wrong dates. [C9](#c9--compare-two-exact-exercise-performances) · [C10](#c10--correct-the-date-of-an-independent-session) |
| Training intelligence | TI1–TI5 already cover target explanation, a useful coaching action, Block Review, lighter-week review and bodyweight alongside strength. Additional recommendation surfaces would compete with those decisions. | Improve usable evidence through convenient effort capture and direct, manual comparison and planning controls. Keep each existing TI evidence gate and one Home coaching action. [C4](#c4--rate-a-set-during-rest) · [C8](#c8--apply-a-weekly-target-to-selected-future-weeks) · [C9](#c9--compare-two-exact-exercise-performances) |
| Bodyweight | Dated entries and trend support a useful habit. Adding an entry can prefill a goal or old reading, even when nothing was measured today. | Distinguish a recorded value, new entry and goal. Keep the existing trend and exact dated edit across Home and Progress. [C2](#c2--require-an-observation-before-saving-a-measurement) · [C6](#c6--make-daily-check-in-a-short-task) |
| Recovery | A recorded check-in and contextual load are useful. Home goes into the analytics detail to enter a daily reading, and unanswered fields can be stored as zero. | Save a short explicit observation from Home and review it in Recovery. Preserve evidence coverage, sources and missing values. [C2](#c2--require-an-observation-before-saving-a-measurement) · [C6](#c6--make-daily-check-in-a-short-task) |
| Running and Android | Local route recording, manual entries, device recovery and exact activity records matter. A Quick Start save warning may only be shown in a toast. | Persistent, accurate recovery status for the exact run and useful existing on-device permission controls. [C7](#c7--keep-run-save-and-recovery-outcomes-actionable) |
| Settings and personalisation | Equipment, goals, appearance and units are useful when they influence an actual task. Permission, preference and actual alert delivery can be hard to distinguish. | Use the one settings owner from the task it affects, explain consequences and retain manual control. [C5](#c5--choose-equipment-from-the-session) · [C7](#c7--keep-run-save-and-recovery-outcomes-actionable) |
| Data | Existing JSON and photo ZIP enable transfer. Two distinct file paths increase the chance of an incomplete transfer, and recovery scope is easy to misread. | Prove safe two-file transfer first, then consider a single archive. [Backup design](trust.md#backup-transfer-import-and-reset-flows) · [C11](#c11--offer-one-portable-archive-for-device-transfer) |

## 1. Essential corrections

V0 photo preservation is the first mandatory standalone safety correction. V4a/V5a backup truth and cross-store recovery, V9a reflow and V15a/b safe installed updates remain essential. [V0 specification](replace-photo-safety.md) The two findings below are from source review and get focused regression tests before their proposed implementation.

### C1 · Protect performed sets during swaps and fills

- **Limitation and benefit.** The swap helper moves the entire set array under the new exercise, including already logged sets and original loads. The previous-value writer checks set mode before copying a rep/time/distance value, but can assign weight earlier. Closing those paths protects exact training evidence and avoids applying an unrelated load. [Swap mutation](../../../js/workout-order.js) · [Picker](../../../js/workout/exercise-picker.js) · [Previous-value writer](../../../js/workout.js)
- **Interaction.** For an unstarted exercise, use the current swap sheet and preview the old and new names plus the set count and targets which apply. For a different exercise or load basis offer “Choose load” instead of reusing the prior load. After a completed set, show **Add alternative** in the same picker and retain the original performed row. The athlete can manage remaining unlogged work through existing explicit controls. Keep the original plan and recorded adherence honest.
- **Architecture, integrity and offline.** Gate suggestions, full-library and custom-name swaps at the mutation boundary. Apply existing set-mode, basis and logged-work rules to compatible blank fields. Never complete an input through fill, re-label performed sets or rewrite prior suspect history. Preserve set order, session identities, exact evidence, superset grouping and unrelated work. Revalidate before local write and preserve drafts on failure.
- **Dependencies and agent.** High. Codex specifies the mutation and identity boundary, Flash implements in V8 with V11 review. Precedes C4, C5 and C9.
- **Acceptance.** Two logged barbell sets remain barbell sets after adding a cable alternative, finishing offline, reloading and export/import. An unstarted carry cannot receive rep or incompatible load targets. Filled, completed, mismatched, special-role and warm-up rows remain unchanged by an ineligible fill. Test canonical aliases, exact History, Cancel with zero writes and a failed/stale change.

### C2 · Require an observation before saving a measurement

- **Limitation and benefit.** A new weigh-in can prefill the last weight or goal. The wellness form can write an empty response as zero. Preventing unobserved values makes a reading on the chart trustworthy. [Weigh-in sheet](../../../js/bodyweight-sheet.js) · [Wellness form](../../../js/analytics/views/view-recovery.js)
- **Interaction.** New weight input starts blank. Show “Last recorded” and “Goal” separately. An optional **Use last value** action fills input explicitly and stays editable before Save. Editing an existing date opens that date's value with **Save changes**. A date change uses that date's record or a blank input and protects unsaved typed values. Wellness leaves unanswered ratings unselected and requires at least one valid observation. An athlete can enter 0 h sleep explicitly.
- **Architecture, integrity and offline.** Reuse canonical kg conversion, dated upserts and the wellness owner. Validate missing vs explicit zero through wellness readers, import and merge before selecting a compatible representation. Older zero records are left as stored. Invalid dates cannot fall back to today. Keep drafts and report failed persistence. TI5 sample rules and existing permission scope remain intact.
- **Dependencies and agent.** Medium, Flash in V6/V12. Codex review only if stored field semantics need to change. Prerequisite to C6.
- **Acceptance.** A goal with no weigh-ins cannot be saved through a blank form or plotted as a measurement. A dated lb edit round-trips in canonical kg and updates one record. An unanswered wellness form creates no record, and explicit zero sleep remains distinguishable from missing. Check partial coverage, future/malformed dates, offline reload, Cancel and a write failure.

## 2. Visual and interaction refinement

### C3 · One decision from Today to Train

- **Limitation and benefit.** A second Start tap and inconsistent preview/context waste time on the most common path. A workout initiated from either tab should act on the same session while keeping the full plan readable. [Today model](../../../js/home/today-card.js) · [Move sheet](../../../js/home/move-day-sheet.js)
- **Interaction.** Today and Train share date, plan identity, status and the Start/Resume/Review decision. Show three planned exercises by default and two in Home’s Compact mode, with all remaining exercises and targets inline. Keep the quiet **Choose another workout** path in Train. The week rail opens the existing planned detail and eligible **Move workout** action. Progress uses the earlier design's managed overflow for secondary actions while keeping headings, filters and evidence readable. Reuse Studio layouts and named Back controls. [Design specification](experience.md)
- **Architecture, integrity and offline.** Reuse schedule resolution, workout identity and route/focus owners. Keep existing move eligibility and Undo, including logged and occupied dates. No additional programme store or new scope for moving dates. Updates and draws remain local.
- **Dependencies and agent.** Medium, Flash after V2/V3 through V7 and V9a. V9a can ship separately.
- **Acceptance.** A moved or partially completed workout has the same date, target and identity in both tabs, week rail and History after offline finish. Verify occupied days, Sunday-start, no plan, alternate routine and one-off resume. At 320 px and 200% both themes retain the complete list and keyboard access to all Progress header actions with no whole-document overflow.

## 3. Improvements to existing features

### C4 · Rate a set during rest

- **Limitation and benefit.** RIR requires finding set options as focus advances to the next row. Optional rating in the rest interval reduces taps and makes it easier to record evidence the app already uses. [Set sheet](../../../js/workout/set-sheet.js) · [Effort owner](../../../js/workout/effort.js)
- **Interaction.** Add a quiet **Rate set 2** action for the last eligible completed working set in the existing rest dock. Open the existing scale titled “Reps left in set 2”. The clock stays legible and continues running. After Save, return to the prior workout focus without opening the keyboard. A rated set shows the recorded value and an Edit action. When there is no running rest, set options still work. Never open the rating prompt automatically.
- **Architecture, integrity and offline.** Use exact exercise, set and workout identity and the existing effort normaliser. Revalidate before saving. Rating does not start rest, change completion or fill a missing rating elsewhere. Preserve IM3/TI calculations and work offline.
- **Dependencies and agent.** Medium, Flash after C1 and V8 dock/focus. V9b reviews evidence. Android timer and keyboard go through existing hardware acceptance.
- **Acceptance.** Logging set 2 and choosing 2 RIR affects only that set after reload, with the same elapsed or paused rest and next input. Cancel, expired rest and an edited/removed source row have safe outcomes. Tab, Back and Skip remain available at 320/200%. The unrated path costs no additional taps, and rating during rest costs fewer taps than opening set options.

### C5 · Choose equipment from the session

- **Limitation and benefit.** The app already filters substitutions and uses a profile for plates. The chosen profile is easiest to change away from the actual workout. A contextual entry makes the next set and shortlist usable when the athlete changes gyms. [Equipment profiles](../../../js/equipment-profiles.js) · [Substitution shortlist](../../../js/workout/substitutions.js)
- **Interaction.** Show “Equipment · Hotel gym” in the workout preview and current workout Settings, and label the profile used by the swap shortlist. The existing picker can select another active profile and return to the same exercise. State the consequence before committing. Order compatible favourites first and keep **Browse all exercises** available.
- **Architecture, integrity and offline.** Use the existing active profile, catalogue and favourites. A profile change refreshes future plate hints and suggestions while leaving typed values, completed sets and prescribed targets intact. Do not treat today's profile as proof of historical hardware. Retain no-match/custom fallback and alias/duplicate protections. No location, permissions or new per-session store.
- **Dependencies and agent.** Medium, Flash in V6/V8 after C1 and V2/V3 contextual return.
- **Acceptance.** Offline switching updates eligible candidates and plate hints, incompatible favourites stay excluded and the athlete returns to the invoking exercise. Cancel leaves profile and picker untouched. A switch with partially logged work preserves all recorded data and load identity after reload.

### C6 · Make daily check-in a short task

- **Limitation and benefit.** Home directs athletes to the recovery analytics form for a brief daily task. Keep recording short and the evidence easy to revisit from the result.
- **Interaction.** Open one **Daily check-in** sheet from Home or Progress with today's local date, labeled sleep/mood/soreness and one Save. If a record exists, show **Edit check-in**. After saving offer **View recovery**. Home's Weight action opens C2's same dated form directly. Keep weigh-in and recovery independent and optional.
- **Architecture, integrity and offline.** Reuse a single validated entry owner per record type. Preserve manual and native Health Connect evidence separately. No second score, new reminder, default ratings or health inference. Same-date edits use dated upsert and remain readable after offline restart.
- **Dependencies and agent.** Medium, Flash under V6/V12 after C2, V2 and V7.
- **Acceptance.** Home opens the form in one tap offline. Saving an answered field updates the existing Recovery destination, with missing fields still missing. Edit updates exactly one date and a failed Save preserves draft. Module disablement removes the entry according to current policy while retaining recorded data. Check focus return and sparse/no-data states.

### C7 · Keep run save and recovery outcomes actionable

- **Limitation and benefit.** GPS finalisation saves routes and sessions separately and preserves the Android journal on incomplete durable finalisation. For Quick Start a save warning can be a toast, making it hard to tell what to recover and avoid duplicate logging. [GPS finalisation](../../../js/gps-tracker.js) · [Native alert status](../../../js/notifications.js)
- **Interaction.** In the existing receipt show a durable row above metrics distinguishing “Run saved”, “Run saved · Route still needs recovery”, “Run saved without a route” and “Run needs recovery”. Link an exact saved activity. Offer **Retry route save** only with verified same-session route bytes or reopen the existing protected recovery flow. For Android alerts, distinguish app OS permission, rest channel and exact/inexact delivery in existing Settings. Show system-settings entry where supported.
- **Architecture, integrity and offline.** Keep journal acknowledgement behind durable storage checks and exact run/session/route identity. Retry is idempotent and can only act on the verified source. If the browser cannot prove bytes remain, state that and give the applicable supported action. Preserve run/walk split, facts, current permissions, native trust boundary and offline recording. No new tracking mode.
- **Dependencies and agent.** Medium status/presentation, Flash in V11/V12. A new retry mutation or journal coordination is high risk, designed separately by Codex after V5a. Hardware evidence remains with owner.
- **Acceptance.** With two same-day runs and one retained failed route, Retry restores only that route and does not duplicate an activity. With an offline map, missing coordinates or native acknowledgement failure, show distinct truthful outcomes. Exercise force-stop and relaunch, permission denied/revoked, no retained bytes and exact History. Verify browser and physical Android independently.

## 4. Valuable new functionality for 1.0

### C8 · Apply a weekly target to selected future weeks

- **Limitation and benefit.** Copying the previous week or applying a shape to all weeks exists. A repeat edit for two or three future weeks is unnecessarily broad or repetitive. A bounded preview helps a lifter update a block without accidental overwrites. [Programme editor](../../../js/program_builder.js) · [Weekly modifiers](../../../js/programs/progression.js)
- **Interaction.** In Advanced week editing choose **Apply this weekly target to other weeks**. Select a supported existing weekly fallback for sets or reps, then eligible weeks. Show compact before/after rows, name excluded weeks and per-exercise overrides, and offer **Apply to N weeks** plus scoped Undo. Personal programmes only.
- **Architecture, integrity and offline.** Reuse the existing weekly modifiers and editor snapshot/Undo. Commit all eligible selected values together after revalidating programme, activation and week context. Exclude started/touched, archived and deload or lighter-week exceptions. Retain per-exercise overrides. Where safe future-only edits cannot be proven for active variants, ship only for inactive personal programmes. No nested per-lift/week schema and no automatic changes.
- **Dependencies and agent.** Medium/High, Flash after V10 with Codex plan and TI4 boundary review.
- **Acceptance.** A three-week request with a touched or deload week updates only eligible targets across preview and Train. Old recorded targets and excluded weeks are unchanged. Stale preview, failed write or Cancel causes no partial edit. Undo refuses newer conflicting edits. Verify reactivation, existing shape application and older programme import/export. Works offline.

### C9 · Compare two exact exercise performances

- **Limitation and benefit.** Exercise detail shows a latest comparison and a session list. Picking two named occurrences lets athletes see which sets changed, including on a same-date double session. [Exercise model](../../../js/analytics/exercise-detail.js) · [Evidence view](../../../js/analytics/views/view-strength-entity.js)
- **Interaction.** Add **Compare sessions** beside Session history. Pick twice from that exercise's dated exact records. Show names/date, relevant provenance and labeled working-set values, and links to both exact records. Use existing estimate/basis rules only when genuinely comparable; otherwise show “Different setups · review each record” with raw values. Stack the two labeled columns at narrow/large text. No new metric or suggested programme action.
- **Architecture, integrity and offline.** Read existing exercise/record owners by exact activity ID and use existing comparability policy. Keep selections transient and preserve originating range. Same-day selections may both be displayed without counting as independent TI trend samples. Unknown gear or ambiguous alias cannot qualify for a comparative inference. No writes or network.
- **Dependencies and agent.** Medium, Flash after V9b/V11 using established evidence contracts. Escalate a material new evidence rule for Codex review. C1 protects new logging.
- **Acceptance.** Exact same-day and archived records resolve independently. Deletion or ambiguous IDs report the source unavailable. Unknown or mismatched basis shows factual sets without an estimate delta. Valid comparable data follows existing bounds and units. State reload and Back never pick another record, and return restores range and focus. Offline works with zero writes.

### C10 · Correct the date of an independent session

- **Limitation and benefit.** History can edit recorded values but preserves the original date. An errant manual date distorts weekly totals or pushes athletes toward delete and recreate. [Saved editor](../../../js/workout/edit-saved.js) · [History identity](../../../js/activities/model.js)
- **Interaction.** History → Edit → **Correct date** shows the current and proposed date, effect on History/ranges and the exact activity. Save and return to that activity. Block conflicts with a reason and retain the original. Keep existing Delete separate.
- **Architecture, integrity and offline.** Spike whether stable identity and existing storage remain compatible. Initially allow only exact-ID independent manual strength and independent manual run/walk records, without GPS, linked plan, imported identity, incompatible timestamps or another linked activity in the source slot. If not safe in that envelope, defer. Keep independent activities, values and provenance intact and exact evidence links stable. One date writer with recoverable write/Undo.
- **Dependencies and agent.** High, Codex spike after V11/V12; Flash builds a proven bounded design. Optional after C8/C9.
- **Acceptance.** Correct a wrong date into a date with a separate activity and retain both exact records. Reject GPS, archive, imported, ambiguous, conflicting timestamp and shared-slot cases. Cancel/failure retain the original, and offline reload, export/import, exact evidence and Undo agree.

### C11 · Offer one portable archive for device transfer

- **Limitation and benefit.** JSON and photo ZIP work independently. A move that successfully completes only one operation can lose part of the athlete's history on the destination. One transfer file helps when changing device. [Backup scopes](trust.md#what-the-app-can-recover-today) · [ZIP reader and writer](../../../js/portability/zip.js)
- **Interaction.** After V5a, add **Save transfer archive** under Data with verified item counts, format, private location/photo scope and bounded size where available. Restore uses the established preview/confirm path and separately reports training, routes and photo images. Missing bytes prevent a “complete” result. Retain standalone formats under Other export formats.
- **Architecture, integrity and offline.** Propose a versioned container for existing JSON and JPEG payloads after verifying device limits and transaction safety. Use existing ZIP and restore owners where their bounds fit. Retain backwards compatibility, stage verified components, use durable exact outcomes and do not expose native private state files. Same offline and local file boundary.
- **Dependencies and agent.** High, Codex after V5a/V5b and hardware transfer proof, Flash for chooser/result UI. Prioritised conditional candidate ahead of C10. Proceed to complete restore only after feasibility and recovery evidence. Safe independent JSON plus photo ZIP remains the release requirement.
- **Acceptance.** Across Android and PWA, restore routes and exact image bytes from an archive, export again and prove idempotent re-import. Test bounded large files, malformed/future manifest, unreadable images, quota, provider cancel, interruption and retry. No false completion or altered source file.

## 5. Larger capabilities for later cycles

| Capability | Athlete value and boundary |
| --- | --- |
| Planned intervals, pace guidance and hybrid programme expansion | Advanced athletes could coordinate endurance and strength prescriptions. Cycle 4 owns programme/run intent and comparable evidence. 1.0 focuses on durable recording, existing activity quality and recovery. |
| Garmin, advanced native integration and sensor evidence | Less manual recording and richer device evidence are useful. Cycle 5 owns permissions, source-of-truth and duplicate policy, provider failures and physical-device tests. The app remains usable without a device or connection. |
| Adaptive programmes and multiple active tracks | Complex schedules could benefit from coordination. Automatic or parallel plans need date and archive semantics and a much stronger evidence and rollback contract. Revisit after explicit manual controls and TI decisions are proven. |
| Encrypted transfer, cloud sync or accounts | Optional user-held export encryption warrants a separate key and recovery design. Cloud services conflict with current local-first scope unless separately approved. |
| Exercise media and persistent equipment identity | Rights-cleared technique and comparable machine history may help. Consider separate licences, offline payload and additive history/import policy. The current active equipment profile cannot prove old setup identity. |

## Additional proposals from the screen review

The table classifies every existing and added proposal against the expanded review categories. The details above remain the specifications for C1–C11. C11’s data contract, feasibility and required evidence now live in [Portable transfer](portable-transfer.md).

| Proposal | Class | Recommended scope |
| --- | --- | --- |
| C1 · Performed sets and compatible fill | Essential correction | Mandatory |
| C2 · Explicit observations | Essential correction | Mandatory |
| C3 · Today and Train decision | UX improvement | Mandatory |
| C4 · Rate during rest | Existing feature enhancement | Mandatory |
| C5 · Contextual equipment | Existing feature enhancement | Mandatory |
| C6 · Quick check-in | Existing feature enhancement | Mandatory |
| C7 · Actionable run outcomes | Existing feature enhancement | Mandatory; new journal retry only after proven |
| C8 · Selected future-week edit | New 1.0 capability | Mandatory |
| C9 · Two exact performances | New 1.0 capability | Mandatory |
| C10 · Correct manual-session date | New 1.0 capability | Optional after identity feasibility |
| C11 · Complete transfer archive | New 1.0 capability | Serious conditional candidate, prioritized above C10. Safe separate backups mandatory |
| C12 · Decision-first Studio | UI refinement | Mandatory |
| C13 · First workout without setup | UX improvement | Mandatory |
| C14 · Find exact workouts | Existing feature enhancement | Mandatory |
| C15 · Workout continuity across tabs and pushed views | UX improvement | Mandatory |
| C16 · Personalise the lower Home sections | Existing feature enhancement | Mandatory within the current storage owner |
| Earlier later-cycle items | Deferred future capability | No 1.0 dependency |

### C12 · Decision-first Studio

- **Limitation and benefit.** Inconsistent header, title, surface and selection treatment makes it harder to find the next action under time pressure. Establish one strong first action and consistent reading order.
- **Interaction and visual treatment.** Adopt the [Studio evolution spec](experience-evolution.md#visual-system-and-shell), with a shallow decision surface, flat lists, numeric emphasis, exact evidence links and a single desktop/mobile shell. Consolidate Progress summaries behind a topical index and preserve existing evidence routes. Use Light and Studio dark treatment with semantic status contrast.
- **Ownership and offline.** Existing tokens/theme, templates and feature CSS, navigation/focus and chart owners. No changed persistence or remote assets. Keep offline views equivalent and CSS safe under zoom.
- **Complexity, dependency and agent.** Medium/High, Flash for token/feature adoption after shared visual acceptance in V1. Codex reviews architecture and extracts the bounded shell design in V2 only where needed.
- **Acceptance.** From the five first-decision screens, the athlete can identify the next action and data state without scrolling past an unrelated card. Test Light/Studio dark, existing alternate palettes when tokens change, 320/200%, desktop/mobile and inset/keyboard behavior. Assert local viewport geometry including exact focus/selected contrast. Desktop and mobile reach identical routes.

### C13 · First workout without setup

- **Limitation and benefit.** Setup choices are important but can delay the first useful action. New users need a safe restore path while experienced athletes should be able to start immediately.
- **Interaction and visual treatment.** One welcome says where data lives and offers **Start a workout** first with equally findable Restore, plus optional Equipment/Profile and Choose a programme. Skip future decisions until context makes them useful. Preserve the real stored athlete if a prior installation or staged recovery exists. After a first saved session, offer exact History and sparse Progress with an honest first-session state.
- **Ownership and offline.** Reuse onboarding guard, workout session owner, preference paths and validated restore. No forced account, permission, goal or programme. Starting without setup creates one independent session and no synthetic rows.
- **Complexity, dependency and agent.** Medium, Flash after V3, V5a, V7 and V8.
- **Acceptance.** A clean offline install can start and finish a real workout without filling a profile. An existing/corrupt install with recovery available cannot be overwritten by welcome. Cancel Restore returns to the same choice. A single session does not create a trend, and after reload Back leads to valid contexts.

### C14 · Find exact workouts by date, exercise and programme

- **Limitation and benefit.** Quick search and activity filters work, but a long history needs a precise way to recall a dated performance or programmed work without guessing the title.
- **Interaction and visual treatment.** History keeps one list and visible search. Offer a compact **Filters** disclosure for local date/range, exact exercise and eligible programme/activation, with active filters and Clear. Use search aliases only for candidate exercise selection. Show dated results and start time/provenance where observed. Preserve the preceding selection and query on exact-detail Back.
- **Ownership and offline.** Use the canonical activity model and catalogue. Join verified programme/activation IDs, preserving distinct imported/independent rows and no fallback to a same-name plan. No data mutation, cloud index or stored search history. Keep efficient scoped collection from real local records.
- **Complexity, dependency and agent.** Medium, Flash after V2 and V11, alongside C9.
- **Acceptance.** Filter a same-day strength session and two separate runs by date and activity without conflating them. Archived and current same-name programmes remain distinct. Deleting or relabelling a filtered record updates the view without silently selecting a neighbour. Large history uses bounded rendering and local response remains usable. Check Clear, alias/custom exercises, Back and large text.

### C15 · Resume one workout across the shell

- **Limitation and benefit.** Context links matter while lifting but returning from another primary destination can cost multiple navigation actions. An active athlete needs a reliable way back without losing drafts.
- **Interaction and visual treatment.** Show a quiet **Resume workout** strip above the mobile dock on Progress/Plans and a corresponding wide-screen action. At short screen heights or large text, allow in-flow header placement with equivalent priority. Home and Train continue to lead with Resume, so the strip is unnecessary there. Preserve exact exercise, pending field and rest clock.
- **Ownership and offline.** Use the single active-session owner and existing router with stable identity, no extra workout state. Use existing measured insets and clear status messaging. Drafts and rest recover through the existing device/offline lifecycle.
- **Complexity, dependency and agent.** Medium/High, Flash builds view after C1, V2 and V8; Codex reviews lifecycle implications where V15b reads the same guard.
- **Acceptance.** From a worked set with timer active, visit equipment, Plans and Progress, then Resume offline. The same exact draft, focus target and timer survive. The strip disappears on confirmed Finish/Discard, never obscures a form nor starts another workout. Verify gesture, three-button and keyboard conditions on the owner’s Android device alongside V16.

### C16 · Personalise lower Home sections

- **Limitation and benefit.** Athletes who only lift or who track primarily weight need different supporting information after Today. Existing configuration is useful when a person can find it and predict the resulting change.
- **Interaction and visual treatment.** Provide **Customise Home** from the lower Home or Personalisation. A preview has show/hide and keyboard-accessible move up/down controls for supported optional sections. Today and active Resume stay first. Show no inactive training module in preview, preserve the first supported focus target after reorder.
- **Ownership and offline.** Reuse Settings layout owner and stable section IDs, with existing defaults for never configured installations. Hiding a section has no effect on its observations or evidence. Avoid a new Home-schema contract unless a stored key genuinely cannot be safely mapped.
- **Complexity, dependency and agent.** Medium, Flash after V3/V7 and C6. Small UI-only unless a persistent representation change is independently required.
- **Acceptance.** Reorder Week and Check-in using keyboard and touch, hide a card and reload offline. Home reflects changes while Today still resolves exact session and all recorded observations remain in their owners. Restore defaults, remove/disable an optional module, test sparse and returning fixtures and verify 200% text.


C1–C9 and C12–C16 are the owner-accepted core. C11 is the conditional transfer candidate and C10 remains optional after safe records. [Sequencing](implementation.md) · [Owner decisions](README.md#product-owner-decisions)
