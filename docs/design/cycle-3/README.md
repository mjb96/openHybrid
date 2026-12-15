# OpenHybrid 1.0 · Cycle 3 design review

The owner accepted the 1.0 direction in principle in draft PR #499 at `3fe4540d1d29668cadb8a062262971bea9a56a92`. This is the reconciled design closeout against application baseline `1ce773fc04056b57afb70083dc502d0299912d5a`. Each implementation slice and exact PR head remains subject to separate owner approval.

OpenHybrid should make it clear what to train today, what to log next and what the evidence supports doing afterward. When the athlete changes device or installs an update, they should know what happened to their records and what they can recover. Cycle 3 introduces a decision-first Studio experience, a premium workout cockpit, and a Settings and Data centre designed around the athlete’s tasks. The proposed release adds targeted future-week editing and exact-session comparison, improves logging, equipment choice and daily check-in, and strengthens data safety. The warm paper, charcoal, teal and typographic hierarchy of Studio stay central.

| Deliverable | Review |
| --- | --- |
| Current application audit, evidence and limits | [Audit](audit.md) |
| Feature-by-feature assessment and classified capability proposals | [Capability review](capabilities.md) |
| 1.0 product direction, visual system, shell and screen transitions | [Studio evolution](experience-evolution.md) · [Existing interaction contracts](experience.md) |
| Complete Settings hierarchy, controls and ownership | [Settings architecture](settings-architecture.md) |
| Storage, portable transfer, restore and installed updates | [Complete transfer and Data centre](portable-transfer.md) · [Safe updates and backup truth](trust.md) |
| Approved sequence and evidence requirements | [Implementation slices](implementation.md) |
| First standalone safety correction | [V0 · Preserve local photos during JSON Replace](replace-photo-safety.md) |
| Underdesigned workflows and visual-spec deadlines | [Visual specification assignments](visual-spec-assignments.md) |
| Interactive Light and Studio dark design | [Open the HTML prototype](../../mockups/cycle-3/index.html) |
| Annotated comparison and responsive gallery | [Screenshot gallery](../../screenshots/cycle-3/README.md) |

## Review the interactive prototype

Open the [local HTML](../../mockups/cycle-3/index.html) with its two scripts and stylesheet in the same directory. Use the **Fixture** picker and theme switch at the top. The **200% text** fixture demonstrates reflow. Fictional data is transient; archive, run-provider and installed PWA events are simulations.

- **Home → Today**. Three planned lifts are visible by default, with a Compact two-row option in **Customise Home**. Expand the same list to see every exercise. Then **Start workout**. Open Target or enter a weight and reps, Log set 1, rate it in the rest region, then **Exercise actions → Substitute or add alternative**. Finish and open the exact History record to see the original set survive.
- **Progress → Compare sessions**. Choose another same-date record and follow its exact result. The new-athlete fixture starts with sparse Progress. History search and Filters can narrow the fixture by date, title/exercise and programme.
- **Plans → Edit programme → Apply a target to future weeks**. Review the two allowed weeks, apply and Undo. Started Week 5 and lighter Week 8 are excluded.
- **Settings → Data & storage**. Preview transfer, validate the sample and inspect backup scope. Use **Restore a backup** with Invalid backup or Partial import to inspect different outcomes. In **App & support → App updates**, try Active strength workout, Offline workout, Interrupted update or Android.
- **Home → Daily check-in**. Save an explicit observation, including 0 hours if chosen, or leave fields unanswered. New, returning, rest-day, extensive-history and no-programme fixtures demonstrate different daily decisions.

[Annotated before-and-after gallery](../../screenshots/cycle-3/README.md)


## Product-owner decisions

| Disposition | Decision and boundary |
| --- | --- |
| Accepted direction | Keep Home, Train, Progress and Plans, the Studio decision surfaces and responsive desktop rail, and local-first PWA/Android behavior. Use the canonical six-category searchable Settings directory and dedicated Data centre. Move each unique Profile capability to a canonical destination and verify parity before removing its duplicate view. |
| First mandatory safety slice | Preserve local photos and their metadata during JSON Replace, including previous-copy restore. V0 stages validated GPS replacements within the route stores and preserves existing Merge identity and precedence. The full recoverable cross-store coordinator and expanded Data flow follow in V5a. [V0 specification](replace-photo-safety.md) |
| Accepted training interaction | One-tap Start, explicit manual next exercise, stacked rows at large text, performed-set identity, compatible previous-value fill, optional effort during rest, contextual equipment without rewriting provenance and explicit bodyweight/wellness observations. Today defaults to three visible prescribed exercises, with an optional Compact two-row view and full inline expansion. |
| Accepted evidence and recovery | Approve scoped future-week edits with preview, exclusions and Undo, and exact-session comparison using existing evidence contracts. Persistent running save/recovery status may offer a retry only with trustworthy evidence from the exact protected journal. |
| Accepted PWA policy with dependency | Safe explicit restart and multi-client coordination. V15b must first prove migration from legacy workers without forcing an update under active work. Routine visual work does not depend on the worker migration. |
| Accepted core | C1–C9 and C12–C16. The owner accepts product direction. Individual slice implementation and each exact PR head require separate approval. |
| Prioritised conditional candidate | C11 feasibility first, then recoverable complete restore, ahead of C10. Trial sizes are investigation points. Keep verified standalone JSON and photo ZIP paths and report what can be covered without data omission. [Transfer evidence and gates](portable-transfer.md) |
| Optional and future | C10 independent manual-session date correction is optional after its separate identity spike. Major running/hybrid expansion, Garmin and advanced native capability remain in later cycles. |

Flash owns routine UI, CSS, feature integration, tests and documentation. Codex is reserved for complex cross-store recovery, service-worker activation, shared lifecycle architecture and comparably high-risk work. [Visual assignment gates](visual-spec-assignments.md) · [Implementation order](implementation.md)

The source and current release workflow take precedence over dated language in the docs. The old settings navigation model describes filters over cards while the current route and registry drive full-screen pages. The engineering contracts contain both pre-photo and delivered-photo paragraphs. The current source implements photo ZIP export/import. Older acceptance text names private Semgrep and separate verification jobs, while the active public-repository workflow uses CodeQL and a fail-closed exact-head aggregate. Preserve the actual contracts when drafting an implementation PR. [Current handoff](../../../HANDOFF.md) · [Engineering contracts](../../ENGINEERING_CONTRACTS.md) · [Required verification workflow](../../../.github/workflows/verify.yml)

## Release readiness for 1.0

| Gate | Evidence required before publication |
| --- | --- |
| Product acceptance | Owner accepts the shipped Light and Studio dark visuals and actual before/after behavior on the exact candidate. Generic CI is necessary alongside the product evidence. Empty to first log, planned/resumed lift to receipt, evidence to exact History, plan edit without hidden changes, cross-install restore and in-place PWA update all pass the slice criteria. |
| Capability acceptance | The owner-approved shortlist passes the [per-capability tests](capabilities.md) on the exact candidate. Show that swap and fill keep real work intact, rating and check-in add no friction to skipping, and selected future-week edits and two-session comparison behave as specified. C12–C16 add visible UX and function to the core. C11 is conditional on feasibility and restore evidence. C10 requires separate approval. |
| Accessibility and layouts | Whole document at 320 and 390 CSS px/200%, 412 px, landscape/keyboard and bounded desktop. Verify AA text and control contrast, named controls, 44 px targets, semantic headings and chart data, keyboard and screen-reader runs, reduced motion, and Back/scroll/focus. Test both Studio themes and alternate palettes wherever colour changes. |
| Data and offline | Restore old and sparse JSON, valid and conflicting photos/routes, mixed same-date activities and older installations. Exercise cancel, duplicate import, partial/failed commit, restart and recovery against snapshots. Fresh install, installed/legacy launch, offline reload and update interruption must retain a coherent release and available data. |
| Web | Required verification passes the candidate PR head, with inventory and Android checks where applicable. Confirm authorised Cloudflare deployment by comparing served shell/worker/module assets with the exact staged release and checking origin/redirects, install, offline cold launch and update over an older real installed PWA. Verify strict CSP and the unresolved Cloudflare beacon configuration with the owner. |
| Android hardware | Athlete owner records device, OS, build and result for APK1 gestural and three-button navigation, system bars/IME/resume, Back/focus, GPS and offline, permission denial, Health Connect, document provider backup/transfer, mirror/force-stop, reminders and physical G5 rest alarms. APK1 navigation and G5 are **NOT RUN**. |
| Publication | Record all distributed build-only versionCodes. Highest in the baseline ledger is 1554. Production updates follow pre-1.0 semantic versioning (`docs/versioning.md`) from the initial `0.9.0` baseline: every production PWA/Android change increments the public version; Settings shows both the running version and internal build identifier; release candidates use `-rc.N`. **`v1.0.0` is reserved** for the first complete, stable public GitHub release after this roadmap, full review/regression/accessibility/performance/security verification, physical Android testing, data/backup/restore/upgrade verification, final docs/notes and explicit owner authorisation. Release tags equal `package.json`, carry concise user-facing notes and a versionCode exceeding distributed builds/previous releases. Verify APK/AAB package ID, signing fingerprint, bundled staged bytes, upgrade, checksums, notes, source/licences and publication lock. Owner explicitly authorises the exact candidate and annotated tag. The old `v0.2.0` checklist is historical; actual publication follows implementation and device acceptance. |

[Repository acceptance criteria](../../../ACCEPTANCE_CRITERIA.md) · [Android and G5 device matrix](../g5-android-device-matrix.md) · [Release ledger](../../RELEASES.md) · [Versioning](../../versioning.md) · [historical v0.2.0 readiness](../v0.2.0-release-readiness.md)


## Verification and limits

The baseline production-like browser audit remains described in [Audit](audit.md). The new prototype scenarios use Chromium and fictional records. The [gallery](../../screenshots/cycle-3/README.md) records the reviewed renders. Prototype verification is design evidence only. Device providers, measured transfer bounds, protected running journal recovery, physical APK1/G5 and installed PWA compatibility still need implementation and device evidence.

The design package specifies comprehensive Settings and responsible fallback routes, with representative interactive leaf controls. Routine creation, superset editing, peripheral Settings leaves and other sample-only workflows have explicit visual-spec owners and deadlines before the relevant feature work. [Visual specification assignments](visual-spec-assignments.md) A native write, app update or data migration claim requires later real implementation and owner approval.
