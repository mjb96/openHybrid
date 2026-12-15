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

## Production semantic versioning

From the next production release, public versions use strict
`MAJOR.MINOR.PATCH` (see [`docs/versioning.md`](versioning.md)). The proposed
baseline for the V3 Settings redesign release is **`1.1.0`**:
- **PATCH**: bug fixes, minor visual improvements and small refinements.
- **MINOR**: new features, substantial redesigns and meaningful improvements.
- **MAJOR**: major application generation changes or breaking compatibility.

`package.json` `version` is the single authoritative public version; the app's
`APP_VERSION`, `package-lock.json` and Android default `versionName` are checked
mirrors. Every production release increments the appropriate component; internal
development commits and documentation-only PRs do not bump the public version.
The displayed version on **Settings → App & support** and **About** is the
bundle's installed/running version, not a fetched latest release.

## Rule

- Record every distributed signed APK here with its versionCode and source.
- Never reset or decrease Android `versionCode`. It remains the repository commit
  count and must be **higher** than the highest recorded versionCode here and
  the previous GitHub Release. The release guard's floor is pinned to the
  highest number in this ledger by `tests/release_version.test.js`.
- Production milestone tags are annotated `vMAJOR.MINOR.PATCH` tags on `main`
  whose version equals `package.json` `version`; a tag that differs from the
  public version, duplicates an existing release, or is not a later semantic
  version than the previous GitHub Release fails closed.
- The annotated tag message is the **concise, user-facing release notes**
  published with the GitHub Release. Write short user-facing bullets (new
  features, improvements, fixes); do not include internal build/cache identifiers
  or commit hashes. The workflow adds version, source commit and certificate
  metadata.
- Suggested notes for the proposed `v1.1.0` baseline (not yet tagged or
  published):
  - Redesigned Settings with six categories, local search and one Profile entry.
  - Studio visual polish across Settings in Light and dark.
  - Accessibility and layout improvements across supported phone widths.
- Build-only `main` runs keep the internal versionName
  `0.0.0-main.<versionCode>` and publish no release. The service-worker
  `openhybrid-vNN-h<hash>` cache revision is also internal and independent of
  the public semantic version.
- Old pre-1.0.0 tag behaviour (GitHub pre-release, no `latest` marking) remains
  in the release guard for historical tags, but the next production baseline is
  `v1.1.0` and a full GitHub Release. The historical
  [v0.2.0 readiness checklist](design/v0.2.0-release-readiness.md) must not be
  used to create a `v0.2.0` tag.
- Publication is owner-authorised only. No tag or GitHub Release is created
  until the owner explicitly approves the exact commit, physical/device gates
  are complete and all required exact-head checks are green. The `v0.2.0`
  milestone is superseded by the `v1.1.0` baseline.
- Build-only workflow artifacts in this public repository are downloadable by
  anyone with repository access; they are **not private distribution**.

See `HANDOFF.md` (Milestone release handoff), [`docs/versioning.md`](versioning.md)
and `docs/ENGINEERING_CONTRACTS.md` for the enforced versioning, identity and
publication procedure.
