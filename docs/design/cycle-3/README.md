# OpenHybrid 1.0 · Cycle 3 design review

Proposed on 8 December 2026, Australia/Sydney, against the approved baseline `1ce773fc04056b57afb70083dc502d0299912d5a`. This branch is for review of the direction and individual implementation slices.

OpenHybrid should make it clear what to train today, what to log next and what the evidence supports doing afterward. When the athlete changes device or installs an update, they should know what happened to their records and what they can recover. This review prioritises those journeys over new metrics or new platform capabilities. The warm paper, charcoal, teal and typographic hierarchy of Studio stay central.

| Deliverable | Review |
| --- | --- |
| Current application audit, evidence and limits | [Audit](audit.md) |
| Product direction, Studio system, navigation and screen specifications | [Product and interaction design](experience.md) |
| Storage, portability, restore and PWA update architecture | [Data and updates](trust.md) |
| Proposed sequencing, owners and executable acceptance criteria | [Implementation slices](implementation.md) |
| Interactive Light and Studio dark design | [Open the HTML prototype](../../mockups/cycle-3/index.html) |
| Annotated comparison and responsive gallery | [Screenshot gallery](../../screenshots/cycle-3/README.md) |

Open the prototype HTML from the checkout. Its fixture controls let you switch to a new athlete, offline workout, invalid backup, partial import, failed or up-to-date update check, Android, and 200% text. The prototype uses transient fictional data and simulates file, update and device outcomes. Use **Settings → Data & backup** to inspect restore, **Settings → App updates** to check a staged update, and **Home → Start workout** to log a set. From the workout, return through Train to Home Settings while the workout is active to see the restart block. Several peripheral editing screens illustrate hierarchy only. The [gallery](../../screenshots/cycle-3/README.md) identifies the measured portions.

## Product-owner decisions

| Disposition | Decision |
| --- | --- |
| Authorised direction | Strength-first, local-first Studio. Retain Home, Train, Progress and Plans. Preserve TI1–TI5, exact History and the shared PWA/Android WebView. Keep development and releases separately authorised. The owner explicitly requires understandable installed PWA updates. |
| Recommended | Adopt the route map and labels in the [experience specification](experience.md). Keep comparable evidence in Progress and records in History. Home uses one contextual coaching action. Train starts Today in one tap and leaves the planned session readable before the tap. |
| Recommended | Make file scope visible before export or restore. Separate JSON, photo ZIP, CSV and FIT; show download initiation separately from completed saves. Use compatible existing formats for 1.0. |
| Owner approval required | **One canonical Settings hierarchy.** Retire the duplicate statistical view in Profile after mapping unique content such as lift targets, achievements and the existing Hybrid Score evidence. Keep optional athlete goals and body measurements under their current owners. Move the AI Coach explainer into About/Help and retain the manual context export. |
| Owner approval required | **Replace semantics and recovery.** Preserve existing photo images across JSON Replace by default, using the existing photo owner and preserving matching metadata. Replace GPS routes with a staged and verified transaction. Preserve the existing merge identity and precedence rules. Approve any additive recovery metadata only if compatible stores cannot make interrupted writes safe. |
| Owner approval required | **PWA activation.** Finish or end the active session and resolve drafts before explicitly restarting to apply a downloaded update. A second open client may need to close or finish its work. Approve the phased worker migration and multi-client protocol before engineering it. |
| Owner approval required | **Plan and workout behaviour.** Approve Train’s direct Start and the narrow stacked logging rows. Finish retains optional metadata and exact performed record. Retain manual transition to the next exercise so effort stays editable. |
| Optional after the core gates | Combined JSON and photo bundle, persistent export history, jump-to matching section in global search, cross-exercise auto-advance, richer goals and new coaching surfaces. Each needs separate evidence and scope. |
| Parked | Major running/hybrid expansion in Cycle 4, advanced native integrations and wearables in Cycle 5, broader maturity and distribution in Cycle 6. No movement imagery proposal without rights and a separate approval. |

The source and current release workflow take precedence over dated language in the docs. The old settings navigation model describes filters over cards while the current route and registry drive full-screen pages. The engineering contracts contain both pre-photo and delivered-photo paragraphs. The current source implements photo ZIP export/import. Older acceptance text names private Semgrep and separate verification jobs, while the active public-repository workflow uses CodeQL and a fail-closed exact-head aggregate. Preserve the actual contracts when drafting an implementation PR. [Current handoff](../../../HANDOFF.md) · [Engineering contracts](../../ENGINEERING_CONTRACTS.md) · [Required verification workflow](../../../.github/workflows/verify.yml)

## Release readiness for 1.0

| Gate | Evidence required before publication |
| --- | --- |
| Product acceptance | Owner accepts the shipped Light and Studio dark visuals and journeys on the exact candidate. Empty to first log, planned/resumed lift to receipt, evidence to exact History, plan edit without hidden changes, cross-install restore and in-place PWA update all pass the slice criteria. |
| Accessibility and layouts | Whole document at 320 and 390 CSS px/200%, 412 px, landscape/keyboard and bounded desktop. Verify AA text and control contrast, named controls, 44 px targets, semantic headings and chart data, keyboard and screen-reader runs, reduced motion, and Back/scroll/focus. Test both Studio themes and alternate palettes wherever colour changes. |
| Data and offline | Restore old and sparse JSON, valid and conflicting photos/routes, mixed same-date activities and older installations. Exercise cancel, duplicate import, partial/failed commit, restart and recovery against snapshots. Fresh install, installed/legacy launch, offline reload and update interruption must retain a coherent release and available data. |
| Web | Required verification passes the candidate PR head, with inventory and Android checks where applicable. Confirm authorised Cloudflare deployment by comparing served shell/worker/module assets with the exact staged release and checking origin/redirects, install, offline cold launch and update over an older real installed PWA. Verify strict CSP and the unresolved Cloudflare beacon configuration with the owner. |
| Android hardware | Athlete owner records device, OS, build and result for APK1 gestural and three-button navigation, system bars/IME/resume, Back/focus, GPS and offline, permission denial, Health Connect, document provider backup/transfer, mirror/force-stop, reminders and physical G5 rest alarms. APK1 navigation and G5 are **NOT RUN**. |
| Publication | Record all distributed build-only versionCodes. Highest in the baseline ledger is 1554. Milestone versionCode must exceed distributed builds. Verify APK/AAB package ID, signing fingerprint, bundled staged bytes, upgrade, checksums, notes, source/licences and publication lock. Owner explicitly authorises the exact candidate and annotated tag. `v0.2.0` remains its own unpublished milestone. Actual 1.0 publication follows implementation and device acceptance. |

[Repository acceptance criteria](../../../ACCEPTANCE_CRITERIA.md) · [Android and G5 device matrix](../g5-android-device-matrix.md) · [Release ledger](../../RELEASES.md) · [v0.2.0 readiness](../v0.2.0-release-readiness.md)


## Local verification

- `npm run verify` passed from the design worktree with process inspection available. The initial restricted-sandbox run could not pass two process-cleanup tests. The host rerun passed both and completed smoke.
- The isolated Chromium workout and muscle-load checks passed. The broad route crawl timed out returning to History; the focused History rerun completed. See [audit coverage and limits](audit.md#browser-verification-boundaries).
- The prototype’s interaction and 200% document geometry checks passed. Rendered guide images were opened and inspected. Relative links resolved. See the [annotated gallery](../../screenshots/cycle-3/README.md).
- The staged web root matched the approved committed baseline byte for byte. Only development Markdown and isolated prototype/gallery files changed. Full browser preflight, deployment and physical Android remain outside this design-only verification. No GitHub PR or milestone release was opened from this branch.
