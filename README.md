<p align="center">
  <img src="icon-512.png" width="104" alt="openHybrid app icon">
</p>

<h1 align="center">openHybrid</h1>

<p align="center">
  <strong>Strength and running, in one offline-first training app.</strong><br>
  No account. No cloud sync. Your training stays on your device.
</p>

<p align="center">
  <a href="https://openhybrid.app/"><strong>Open the web app →</strong></a>
  &nbsp;·&nbsp; <a href="#install">Install</a>
  &nbsp;·&nbsp; <a href="#status">Status</a>
  &nbsp;·&nbsp; <a href="#technical-documentation">Documentation</a>
</p>

> **Pre-release.** openHybrid is an experimental, local-first app under active
> development. It is not yet a Play Store release, Android hardware verification
> is still in progress, and the legal drafts are not final. The source is
> licensed **AGPL-3.0-only**.

<p align="center">
  <img src="docs/screenshots/readme/home-light-390.png" width="330" alt="openHybrid Home showing Today's workout, Start workout, the week calendar and quick actions">
</p>

<p align="center"><sub>Actual app capture at 390 px. All training data shown is fictional.</sub></p>

## Why openHybrid

Most trackers are either a lifting notebook with running bolted on, or a running
app that treats the gym as an afterthought. openHybrid keeps both in the same
training picture: today’s session, the work you actually logged, the load you
are carrying and what changed over time.

It is intentionally local-first. There is no account, backend or automatic
cloud sync. Your records live on the device, and export/import is the deliberate
way to move them.

## What you can do today

- **Start the right session in one tap.** Home leads with today’s workout,
  actual targets and a single Start/Resume/Review action. The full exercise list
  stays visible before you begin.
- **Log strength work without fighting the screen.** Previous values sit beside
  each set, the next weight is focused after a tick, and the rest dock clears the
  next row instead of covering it. Pause, ±15 seconds and Skip stay reachable.
- **See honest progress.** Pulse, training volume, estimated 1RM, personal
  records, bodyweight, measures, muscle load, running pace and best efforts use
  the data you actually recorded.
- **Plan around your life.** Use a strength, hypertrophy, running or hybrid plan;
  build your own; swap exercises; save routines; move a planned day; or start a
  one-off session without rewriting the plan.
- **Bring your history with you.** Import JSON backups, strength/cardio CSV
  files, bodyweight and measurement CSVs, and FIT activities. Export the same
  data at any time.
- **Run without losing the gym.** Manual runs, native GPS tracking on Android,
  route maps, splits, pace, best efforts and race-time estimates sit beside
  strength history and recovery.

<table>
<tr>
<td width="50%" align="center">
  <img src="docs/screenshots/readme/workout-rest-light-390.png" width="280" alt="Active workout with the next set clear above an opaque rest dock"><br>
  <sub><strong>Rest without losing the next set.</strong> Light, 390 px.</sub>
</td>
<td width="50%" align="center">
  <img src="docs/screenshots/readme/progress-dark-390.png" width="280" alt="Progress dashboard in Studio dark showing volume, Pulse and readiness"><br>
  <sub><strong>Progress with context.</strong> Studio dark, 390 px.</sub>
</td>
</tr>
<tr>
<td width="50%" align="center">
  <img src="docs/screenshots/readme/plans-light-390.png" width="280" alt="Plans home with an active hybrid plan, recommendations and the athlete's own plans"><br>
  <sub><strong>Plans you can actually follow.</strong> Light, 390 px.</sub>
</td>
<td width="50%" align="center">
  <img src="docs/screenshots/readme/home-light-390.png" width="280" alt="Home screen with today's strength workout and the week calendar"><br>
  <sub><strong>Today first.</strong> Strength start is one action.</sub>
</td>
</tr>
</table>

<sub>All screenshots are real captures of the current app using fictional training data.</sub>

## Install

### Web app — recommended

1. Open **[openhybrid.app](https://openhybrid.app/)** on your phone or desktop.
2. Use your browser’s **Install app** or **Add to Home Screen** action.
3. The first visit needs a network connection. After it loads, the app works
   offline and updates when you next open it online.

Your training records are stored in that browser/device. Use **Settings → Data & backup**
to export a backup before changing browser, clearing site data or moving device.

### Android — pre-release sideload

Android builds are signed test artifacts produced by the
[Release (AAB + APK) workflow](https://github.com/mjb96/openHybrid/actions/workflows/release-aab.yml).
Open the latest successful run and download the **`openhybrid-release-apk`**
artifact, then open it on the device. The matching AAB is provided for Play
testing; the APK is the installable test build.

- Requires Android 8.0 (API 26) or newer.
- Downloading GitHub Actions artifacts may require a GitHub account; artifacts
  are retained for 30 days.
- This is **not** a Play Store release. Installing replaces an older openHybrid
  build only if it uses the same signing key; the release workflow preserves that
  key and strictly increases `versionCode`. OpenHybrid remains in pre-1.0
  development on the initial `0.9.0` semantic baseline; stable `v1.0.0` is
  reserved for the first complete public GitHub release. Settings → App &
  support shows the running public version and internal build identifier. See
  [`docs/versioning.md`](docs/versioning.md).
- Android adds native GPS, Health Connect and notification bridges. Health
  Connect is read-only and enabled field by field.

## Privacy and your data

- **Local-first:** no account, no openHybrid server and no automatic cloud sync.
- **No app analytics or advertising SDK:** training records are not sent to a
  third party by the app.
- **On-device storage:** app state uses `localStorage`; GPS routes and photos use
  IndexedDB. The Android shell adds an app-private atomic mirror so a WebView
  storage failure does not silently lose the last change.
- **You control movement:** JSON export/import, CSV exports and the Android
  backup folder are the supported ways to move or preserve data. A hosted static
  site still processes standard HTTP request metadata at the CDN/host.
- **Health and location permissions are optional** and requested only for the
  native features that need them. Denying them does not delete existing training
  history.
- **No medical advice.** openHybrid provides general fitness information. It is
  not a diagnosis, treatment plan or substitute for a clinician.

See [SECURITY.md](SECURITY.md) for responsible disclosure. Do not post exploit
details, credentials or personal health data in a public issue.

## Status

**Available now:** the web app, offline PWA install, strength logging with set
types/RIR/RPE and rest, workouts and routines, Plans and the exercise library,
Progress, running and FIT import, bodyweight and measures, Android GPS/Health
Connect builds, data import/export and the Studio Light/dark themes.

**Roadmap proposals — not shipped yet:**

- Closed-app/background rest alerts on Android.
- The next plan-editor and analytics refinements.
- Replacement movement demonstrations with cleared media rights.
- A Play Store/public release, iOS app or cloud-sync service.

These are proposals, not promises. The owner-approved order and evidence live in
[ROADMAP.md](ROADMAP.md) and the
[delivery ledger](docs/IMPROVEMENT_ROADMAP.md). New running scope and public
release remain parked until the Android device gate is complete.

## For contributors

openHybrid is a vanilla JavaScript ES-module PWA with a plain-CSS Studio design
system and a Kotlin Android WebView shell. There is no bundler or backend.

```bash
npm ci                 # Node.js 20–22
npm run verify         # typecheck, precache, workflow/theme guards, unit tests, smoke
npm run browser:verify # real-Chromium product checks
```

The same allowlisted web root is staged into the PWA cache and the Android APK.
Service-worker precache lists are generated; do not hand-edit them. Android
toolchain and signing notes are in [docs/versioning.md](docs/versioning.md).

## Technical documentation

- [Product direction](PRODUCT.md) — purpose, priorities and explicit non-goals
- [Architecture](ARCHITECTURE.md) and [engineering contracts](docs/ENGINEERING_CONTRACTS.md) — module ownership, data boundaries and invariants
- [Studio design system](DESIGN_SYSTEM.md) — tokens, components, layout and visual references
- [Roadmap](ROADMAP.md) and [delivery ledger](docs/IMPROVEMENT_ROADMAP.md) — approved sequence, evidence and session log
- [Handoff](HANDOFF.md) — current baseline, release evidence and next bounded task
- [Acceptance criteria](ACCEPTANCE_CRITERIA.md) — implementation, test and visual gates
- [Agent and contributor instructions](AGENTS.md) — repository workflow, roles and release gate
- [Architecture decisions](docs/ARCHITECTURE_DECISIONS.md) — WebView and Android data-safety ADRs
- [WebView threat model](docs/security/webview-threat-model.md) — trust boundaries and bridge hardening
- [Android device gate](docs/IMPROVEMENT_ROADMAP.md#real-device-gate) — hardware-only checks still required before release
- [Progress design](docs/progress-tab-plan.md), [historical UI review](docs/UI_REVIEW.md) and [roadmap archive](docs/ROADMAP_ARCHIVE.md) — earlier design records and delivered phases

## License

Copyright (C) 2026 the openHybrid contributors.

openHybrid is free software licensed under the
[GNU Affero General Public License v3.0 only](LICENSE) (`AGPL-3.0-only`).
Contributions are accepted under the same licence. Third-party notices are in
[NOTICE.md](NOTICE.md).
