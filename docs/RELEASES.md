# Releases and signed-build ledger

This is the canonical record of signed Android builds that have been distributed,
including build-only testing APKs that never become a GitHub Release. The GitHub
Release history alone is **not** a complete distribution ledger.

## Highest distributed signed build

Highest distributed versionCode: **1554**

| VersionCode | versionName | Source | Distribution |
| --- | --- | --- | --- |
| 1547 | 1.0.1547 | Automatic post-#487 release run `47778163170` (attempt 2) | Signed APK/AAB artifacts; not a GitHub Release |
| 1554 | 0.0.0-main.1554 | Build-only main run `47970576855` from `c6e6756` | Signed APK/AAB workflow artifact `openhybrid-0.0.0-main.1554-47970576855`; not a GitHub Release |

Build-only 1554 was verified as `com.mjb96.openhybrid`, versionName
`0.0.0-main.1554`, certificate SHA-256
`170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`.
APK SHA-256 `555736e6dc20bad931dd16cb03e810fa2d30b5defbdd25f07640a51bf26c0c21`;
AAB SHA-256 `b4692bafaf6162a7b03c58d872febf8af39d976226379cd17a4ada8f323fc55c`.
Both files matched the uploaded `SHA256SUMS-0.0.0-main.1554.txt`; the AAB passed
`jarsigner -verify`. The workflow uploaded artifacts only and published no
GitHub Release. Physical testing of 1554 remains **NOT RUN**.

## Pre-1.0 semantic versioning

OpenHybrid remains in **pre-1.0 development** from the initial public semantic
baseline **`0.9.0`**; the current V8 Active workout cockpit update targets
**`0.10.0`** (see [`docs/versioning.md`](versioning.md)):
- **PATCH**: bug fixes, minor visual refinements and small improvements.
- **MINOR**: new features, significant redesigns and substantial improvements.
- **MAJOR / `1.0.0`**: reserved for a generation/breaking change, with
  **`v1.0.0` reserved for the first complete, stable public GitHub release**.

`package.json` `version` is the single authoritative public source (strict
`MAJOR.MINOR.PATCH` or `MAJOR.MINOR.PATCH-rc.N`); the app's `APP_VERSION`,
`package-lock.json` and Android default `versionName` are checked mirrors.
Every production application update—PWA deployments and Android builds—must
increase the appropriate public version. The PR version-bump gate enforces a
newer public version for changes to shipped web/Android files; internal
development builds, tests/tooling and documentation-only PRs do not bump it.
**Settings → App & support** displays the running public version and the
content-derived internal build identifier (`js/build-info.js`), with **About**
repeating both. Nothing in the app fetches a newer release at runtime.

### Reserved `v1.0.0` release gate

Do not create `v1.0.0` prematurely. The first complete, stable public GitHub
release requires: completion of the current approved roadmap; comprehensive
functional and visual review; full regression, accessibility, performance and
security verification; physical Android device testing; data integrity, backup,
restore and upgrade verification; final documentation and release notes; and
explicit owner release authorisation. Release candidates use `-rc.N` and remain
GitHub pre-releases until that gate is met.

## Rule

- Record every distributed signed APK here with its versionCode and source.
- Never reset or decrease Android `versionCode`. It remains the repository commit
  count and must be **higher** than the highest recorded versionCode here and
  the previous GitHub Release. The release guard's floor is pinned to the
  highest number in this ledger by `tests/release_version.test.js`.
- Production release tags are annotated `v<package.json version>` tags on `main`
  (strict `vMAJOR.MINOR.PATCH` or `vMAJOR.MINOR.PATCH-rc.N`); a tag that differs
  from the public version, duplicates an existing release, moves backwards, or
  tags an RC after its stable release fails closed.
- Pre-1.0 (`0.x.y`) and `-rc.N` milestones are published as GitHub
  pre-releases. Stable `v1.0.0` is the first full public GitHub release.
- The annotated tag message is the **concise, user-facing release notes**
  published with the GitHub Release. Write short user-facing bullets (new
  features, improvements, fixes); do not include internal build/cache identifiers
  or commit hashes. The workflow adds version, source commit and certificate
  metadata.
- Draft notes for the initial **`v0.9.0`** baseline (currently live on the PWA;
  no tag or GitHub Release; any tag/publication awaits separate owner
  authorisation after device gates are reported):
  - Redesigned Settings with six categories, local search and one Profile entry.
  - Require an explicit Male or Female profile choice before using the app.
  - Show the running public version and internal build identifier in Settings.
- Draft notes for the pending **`v0.10.0`** V8 Active workout cockpit update
  (not yet tagged or published):
  - Show your current exercise position and next set more clearly while logging.
  - Keep your draft open with recovery options if finishing cannot be saved.
- Build-only `main` runs keep the internal versionName
  `0.0.0-main.<versionCode>` and publish no release. The service-worker
  `openhybrid-vNN-h<hash>` cache revision and the content-derived internal build
  identifier are internal and independent of the public semantic version.
- The historical [v0.2.0 readiness checklist](design/v0.2.0-release-readiness.md)
  remains superseded; do not create a `v0.2.0` tag. Reuse its physical-device,
  data, offline, signing and publication checks for the pre-1.0 releases and the
  reserved `v1.0.0` gate.
- Publication is owner-authorised only. No tag or GitHub Release is created
  until the owner explicitly approves the exact commit/tag, physical/device gates
  are reported and all required exact-head checks are green.
- Build-only workflow artifacts in this public repository are downloadable by
  anyone with repository access; they are **not private distribution**.

See `HANDOFF.md`, [`docs/versioning.md`](versioning.md) and
`docs/ENGINEERING_CONTRACTS.md` for the enforced versioning, identity and
publication procedure.
