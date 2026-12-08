# OpenHybrid 1.0 · Cycle 3 design review

Proposed on 8 December 2026, Australia/Sydney, against the approved baseline `1ce773fc04056b57afb70083dc502d0299912d5a`. This branch is for review of the direction and individual implementation slices.

OpenHybrid should make it clear what to train today, what to log next and what the evidence supports doing afterward. When the athlete changes device or installs an update, they should know what happened to their records and what they can recover. Cycle 3 introduces a decision-first Studio experience, a premium workout cockpit, and a Settings and Data centre designed around the athlete’s tasks. The proposed release adds targeted future-week editing and exact-session comparison, improves logging, equipment choice and daily check-in, and strengthens data safety. The warm paper, charcoal, teal and typographic hierarchy of Studio stay central.

| Deliverable | Review |
| --- | --- |
| Current application audit, evidence and limits | [Audit](audit.md) |
| Feature-by-feature assessment and classified capability proposals | [Capability review](capabilities.md) |
| 1.0 product direction, visual system, shell and screen transitions | [Studio evolution](experience-evolution.md) · [Existing interaction contracts](experience.md) |
| Complete Settings hierarchy, controls and ownership | [Settings architecture](settings-architecture.md) |
| Storage, portable transfer, restore and installed updates | [Complete transfer and Data centre](portable-transfer.md) · [Safe updates and backup truth](trust.md) |
| Proposed sequencing, owners and executable acceptance criteria | [Implementation slices](implementation.md) |
| Interactive Light and Studio dark design | [Open the HTML prototype](../../mockups/cycle-3/index.html) |
| Annotated comparison and responsive gallery | [Screenshot gallery](../../screenshots/cycle-3/README.md) |

## Review the interactive prototype

Open the [local HTML](../../mockups/cycle-3/index.html) with its two scripts and stylesheet in the same directory. Use the **Fixture** picker and theme switch at the top. The **200% text** fixture demonstrates reflow. Fictional data is transient; archive, run-provider and installed PWA events are simulations.

- **Home → Start workout**. Open Target or enter a weight and reps, Log set 1, rate it in the rest region, then **Exercise actions → Substitute or add alternative**. Finish and open the exact History record to see the original set survive.
- **Progress → Compare sessions**. Choose another same-date record and follow its exact result. The new-athlete fixture starts with sparse Progress. History search and Filters can narrow the fixture by date, title/exercise and programme.
- **Plans → Edit programme → Apply a target to future weeks**. Review the two allowed weeks, apply and Undo. Started Week 5 and lighter Week 8 are excluded.
- **Settings → Data & storage**. Preview transfer, validate the sample and inspect backup scope. Use **Restore a backup** with Invalid backup or Partial import to inspect different outcomes. In **App & support → App updates**, try Active strength workout, Offline workout, Interrupted update or Android.
- **Home → Daily check-in**. Save an explicit observation, including 0 hours if chosen, or leave fields unanswered. New, returning, rest-day, extensive-history and no-programme fixtures demonstrate different daily decisions.

[Annotated before-and-after gallery](../../screenshots/cycle-3/README.md)

## Product-owner decisions

| Disposition | Decision |
| --- | --- |
| Authorised direction | Strength-first, local-first Studio. Retain Home, Train, Progress and Plans. Preserve TI1–TI5, exact History and the shared PWA/Android WebView. Keep development and releases separately authorised. The owner explicitly requires understandable installed PWA updates and authorised capability proposals, including targeted improvements to the existing running and Android experience. |
| Recommended | Adopt the route map and labels in the [experience specification](experience.md). Keep comparable evidence in Progress and records in History. Home uses one contextual coaching action. Train starts Today in one tap and leaves the planned session readable before the tap. |
| Recommended | Make file scope visible before export or restore. Separate JSON, photo ZIP, CSV and FIT; show download initiation separately from completed saves. Use compatible existing formats for 1.0. |
| Owner approval required | **One canonical six-category Settings directory.** Retire the duplicate statistical view in Profile after mapping unique content such as lift targets, achievements and the existing Hybrid Score evidence. Keep optional athlete goals and body measurements under their current owners. Move the AI Coach explainer into About/Help and retain the manual context export. |
| Owner approval required | **Replace semantics and recovery.** Preserve existing photo images across JSON Replace by default, using the existing photo owner and preserving matching metadata. Replace GPS routes with a staged and verified transaction. Preserve the existing merge identity and precedence rules. Approve any additive recovery metadata only if compatible stores cannot make interrupted writes safe. |
| Owner approval required | **PWA activation.** Finish or end the active session and resolve drafts before explicitly restarting to apply a downloaded update. A second open client may need to close or finish its work. Approve the phased worker migration and multi-client protocol before engineering it. |
| Owner approval required | **Plan and workout behaviour.** Approve Train’s direct Start and the narrow stacked logging rows. Finish retains optional metadata and exact performed record. Retain manual transition to the next exercise so effort stays editable. |
| Recommended 1.0 shortlist | **C1–C9.** Correct swap/fill and measurement handling. Improve Today, rest effort, contextual equipment, short check-in and run recovery. Include selected future-week edits and exact-session comparisons as the two new release workflows. See [capability specifications](capabilities.md). |
| Owner approval required | **Workout data and effort.** Keep performed sets on their original lift. After any set is logged, use Add alternative. Carry only compatible fields in a pre-log swap or fill. Approve the optional rest-dock RIR entry and unchanged effort evidence policy. |
| Owner approval required | **Personalisation.** Contextual equipment choice changes the existing active profile. It does not record an inferred historical machine identity or modify an entered load. New observations require an explicit entry, and optional wellness fields must distinguish unanswered from an explicit zero. Review any storage semantic change separately. |
| Owner approval required | **Programme and evidence expansion.** Approve selected future-week fallback sets/reps on personal programmes with start/archive/deload exclusions. Active-plan support requires proof. Approve a read-only comparison of two exact sessions, with inference limited to the existing comparable evidence rules. |
| Owner approval required | **Running recovery.** Approve persistent save status and an exact retry only if the existing protected journal can supply verified same-session bytes. Keep native permissions and tracking scope fixed. |
| Owner approval required | **Visible Studio evolution.** Approve the stronger first-action hierarchy, two lifted decision colours, desktop rail, lower Home order and active-workout continuity strip. Preserve the existing palette IDs, system face, four destinations and Studio status roles. |
| Recommended additional core | **C12–C16.** Decision-first Studio, faster first workout, exact History filtering, workout continuity and existing Home personalisation. [Expanded feature register](capabilities.md#additional-proposals-from-the-screen-review) |
| Serious 1.0 candidate | **C11 complete archive.** Prioritise a bounded feasibility and read-only validation trial. Require proven real-provider memory bounds and recoverable cross-store restore before offering the combined file as complete. Safe standalone JSON plus photo ZIP remains mandatory. [Stages and tests](portable-transfer.md#ship-in-separately-reviewable-stages) |
| Optional after the core gates | **C10 independent manual date correction** stays a separate identity spike. Persistent export history, new goal schemas and automatic progression, and cross-exercise auto-advance stay out of the recommended release scope. |
| Parked | Major running/hybrid expansion in Cycle 4, advanced native integrations and wearables in Cycle 5, broader maturity and distribution in Cycle 6. No movement imagery proposal without rights and a separate approval. |

The source and current release workflow take precedence over dated language in the docs. The old settings navigation model describes filters over cards while the current route and registry drive full-screen pages. The engineering contracts contain both pre-photo and delivered-photo paragraphs. The current source implements photo ZIP export/import. Older acceptance text names private Semgrep and separate verification jobs, while the active public-repository workflow uses CodeQL and a fail-closed exact-head aggregate. Preserve the actual contracts when drafting an implementation PR. [Current handoff](../../../HANDOFF.md) · [Engineering contracts](../../ENGINEERING_CONTRACTS.md) · [Required verification workflow](../../../.github/workflows/verify.yml)

## Release readiness for 1.0

| Gate | Evidence required before publication |
| --- | --- |
| Product acceptance | Owner accepts the shipped Light and Studio dark visuals and journeys on the exact candidate. Empty to first log, planned/resumed lift to receipt, evidence to exact History, plan edit without hidden changes, cross-install restore and in-place PWA update all pass the slice criteria. |
| Capability acceptance | The owner-approved shortlist passes the [per-capability tests](capabilities.md) on the exact candidate. Show that swap and fill keep real work intact, rating and check-in add no friction to skipping, and selected future-week edits and two-session comparison behave as specified. C12–C16 add visible UX and function to the core. C11 is conditional on feasibility and restore evidence. C10 requires separate approval. |
| Accessibility and layouts | Whole document at 320 and 390 CSS px/200%, 412 px, landscape/keyboard and bounded desktop. Verify AA text and control contrast, named controls, 44 px targets, semantic headings and chart data, keyboard and screen-reader runs, reduced motion, and Back/scroll/focus. Test both Studio themes and alternate palettes wherever colour changes. |
| Data and offline | Restore old and sparse JSON, valid and conflicting photos/routes, mixed same-date activities and older installations. Exercise cancel, duplicate import, partial/failed commit, restart and recovery against snapshots. Fresh install, installed/legacy launch, offline reload and update interruption must retain a coherent release and available data. |
| Web | Required verification passes the candidate PR head, with inventory and Android checks where applicable. Confirm authorised Cloudflare deployment by comparing served shell/worker/module assets with the exact staged release and checking origin/redirects, install, offline cold launch and update over an older real installed PWA. Verify strict CSP and the unresolved Cloudflare beacon configuration with the owner. |
| Android hardware | Athlete owner records device, OS, build and result for APK1 gestural and three-button navigation, system bars/IME/resume, Back/focus, GPS and offline, permission denial, Health Connect, document provider backup/transfer, mirror/force-stop, reminders and physical G5 rest alarms. APK1 navigation and G5 are **NOT RUN**. |
| Publication | Record all distributed build-only versionCodes. Highest in the baseline ledger is 1554. Milestone versionCode must exceed distributed builds. Verify APK/AAB package ID, signing fingerprint, bundled staged bytes, upgrade, checksums, notes, source/licences and publication lock. Owner explicitly authorises the exact candidate and annotated tag. `v0.2.0` remains its own unpublished milestone. Actual 1.0 publication follows implementation and device acceptance. |

[Repository acceptance criteria](../../../ACCEPTANCE_CRITERIA.md) · [Android and G5 device matrix](../g5-android-device-matrix.md) · [Release ledger](../../RELEASES.md) · [v0.2.0 readiness](../v0.2.0-release-readiness.md)


## Verification and limits

The baseline production-like browser audit remains described in [Audit](audit.md). The new prototype scenarios use Chromium and fictional records. The [gallery](../../screenshots/cycle-3/README.md) records the reviewed renders. Prototype verification is design evidence only. Device providers, exact transfer limits, running journal recovery, physical APK1/G5 and installed PWA compatibility still need their intended implementation and device evidence.

The design package specifies comprehensive Settings and responsible fallback routes, with representative interactive leaf controls. Peripheral goals, full routine creation, full per-feature filtering, superset editing and hardware permission integrations are still underdesigned visually or represented only by a sample. Production ownership and acceptance boundaries are documented. A native write, app update or data migration claim requires later real implementation and owner approval.
