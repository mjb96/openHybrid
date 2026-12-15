# Versioning & Toolchain Reproducibility

## Public semantic versioning policy

OpenHybrid uses **MAJOR.MINOR.PATCH** for every production release, with
`1.1.0` as the proposed baseline for the V3 Settings redesign release.

| Increment | Use for |
| --- | --- |
| **PATCH** (`1.1.0` → `1.1.1`) | Bug fixes, minor visual improvements and small refinements. |
| **MINOR** (`1.1.0` → `1.2.0`) | New features, substantial redesigns and meaningful improvements. |
| **MAJOR** (`1.2.0` → `2.0.0`) | Major application generation changes or breaking compatibility. |

Every production release increments the appropriate component. Internal
development commits and documentation-only PRs do **not** bump the public
version. The version shown in the app is always the version of the bundle
actually running on the device; nothing fetches a newer release at runtime.

## Single authoritative source and checked mirrors

`package.json` → `version` is the **single authoritative public version**.

| Derived mirror | How it is kept in sync |
| --- | --- |
| `js/constants.js` `APP_VERSION` | Checked by `npm run version:check`; baked into the shipped PWA/APK bundle and shown under **Settings → App & support** and **Settings → App & support → About → Installed version**. |
| `package-lock.json` top-level + root package version | Checked by `npm run version:check`; update with `npm install --package-lock-only` when bumping. |
| Android `versionName` | `android/app/build.gradle.kts` reads `package.json` for its local default; the signed release workflow overrides it with the verified tag version and checks the embedded APK/AAB metadata matches. |
| GitHub Release tag / `versionName` | The annotated `vMAJOR.MINOR.PATCH` tag must equal `v<package.json version>`; the release guard computes `versionName` from the tag and rechecks the public version sources. |
| Data export `appVersion` | Uses the bundled `APP_VERSION` of the running build. |

`npm run version:check` (part of `npm run verify`) and the release guard fail on
any drift, malformed version, missing lockfile mirror or a Gradle default that
does not read `package.json`. Precache generation does not change the public
version.

## Android versionCode and internal identifiers

- Android `versionCode` remains the **repository commit count**, strictly
  increasing along `main`. It is **never reset or decreased**. It must exceed
  the last distributed signed build in [`docs/RELEASES.md`](RELEASES.md)
  (currently **1554**) and every previous GitHub Release.
- Signed **build-only** runs from `main` keep the internal versionName
  `0.0.0-main.<versionCode>`; they are not production releases and do not
  change the public semantic version.
- The service worker `CACHE_NAME` (`openhybrid-vNN-h<hash>`) is an internal
  cache revision. Its `vNN` prefix and content-hash suffix are deliberately
  independent of the public semantic version and must not be used as the public
  version. Hashing the content of every precached asset changes the name on any
  asset edit, so installed clients reinstall the worker and never keep an old
  stylesheet while network-first JS moves on.
- Android signing continuity, application ID
  `com.mjb96.openhybrid`, the existing certificate and all data/offline
  behaviour are unchanged by a version bump.

## Production releases and release notes

Production release tags are annotated `vMAJOR.MINOR.PATCH` tags on `main`, for
example `v1.1.0`. The **annotated tag message is the concise, user-facing
release notes** shown in the GitHub Release (the workflow adds version,
source-commit and certificate metadata). Use short user-facing bullets covering
new features, improvements and fixes; keep internal build/cache identifiers and
commit hashes out of the notes. For example:

```sh
git tag -a v1.1.0 -m "Settings redesign

- Redesigned Settings with six categories, local search and one Profile entry.
- Studio visual polish across Settings in Light and dark."
```

The GitHub Release publishes the signed APK, AAB, SHA-256 checksums, notes and
exact source commit.

The release guard fails closed when:

- the ref is not a tag on `main`, the tag is lightweight, the commit is not on
  `main`, or the annotated tag message has no notes;
- the tag is not strict `vMAJOR.MINOR.PATCH`;
- the tag version does not equal `package.json` (`APP_VERSION` must match too);
- a GitHub Release with that tag already exists, or the tag is not a strict
  semantic increase over the previous GitHub Release;
- the commit-count `versionCode` does not exceed the last distributed signed
  build ledger floor (`1554`) or the previous GitHub Release.

Publication is owner-authorised only, uses the existing
`refs/openhybrid/release-lock`, revalidates the tag object and version ordering
before `gh release create`, and never overwrites an existing release. The old
[v0.2.0 readiness checklist](design/v0.2.0-release-readiness.md) is retained
for historical context; the next production baseline is `v1.1.0` under this
policy, and a `v0.2.0` tag must not be created.

## Supported toolchain

| Tool | Version | Pinned in |
| --- | --- | --- |
| Node | 20.x (`>=20 <23`) | `package.json` engines; all CI `setup-node` |
| Java (JDK) | 17 (Temurin) | CI `setup-java`; `compileOptions` |
| Gradle | 8.13 | `gradle/actions/setup-gradle`; `gradle-wrapper.properties` |
| Android SDK / compile+targetSdk | 36 | `android/app/build.gradle.kts` |
| Android minSdk | 26 | `android/app/build.gradle.kts` |

## Dependencies

- Production JS libraries are pinned to **exact** versions in `package.json`
  (`leaflet`) and `package-lock.json` is committed, so `npm ci` is reproducible.
- Leaflet is vendored under `js/vendor/`; production runtime JavaScript never
  loads from a CDN and the app has no backend client.
- **Dependency updates:** bump the exact version in `package.json`, run
  `npm install` to refresh the lockfile, copy the reviewed Leaflet files into
  `js/vendor/`, regenerate the precache, and run `npm run verify`. Do not enable
  automatic major upgrades.

## Known local wrapper gap

`android/gradle/wrapper/gradle-wrapper.jar` and the `gradlew` scripts are **not**
committed, so `./gradlew` doesn't work locally. CI is unaffected — it uses
`gradle/actions/setup-gradle` with a pinned Gradle 8.13. To restore the wrapper
for local dev, run once (with a Gradle 8.13 on PATH):
`cd android && gradle wrapper --gradle-version 8.13` then commit the generated
`gradlew`, `gradlew.bat`, and `gradle/wrapper/gradle-wrapper.jar`.
