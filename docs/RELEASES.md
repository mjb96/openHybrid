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

## Rule

- Record every distributed signed APK here with its versionCode and source.
- Before creating a milestone tag, the tag commit must be **later** than the
  recorded build's commit and its commit-count versionCode must be **higher**
  than the highest recorded versionCode. Do not rely on the GitHub Release list
  to prove this.
- Milestone tags are annotated `vMAJOR.MINOR.PATCH` tags on `main`; the tag
  message is the release notes. Pre-1.0.0 tags publish as GitHub pre-releases.
- Publication is owner-authorised only. TI1–TI5, APK1 and REL1 are delivered.
  `v0.2.0` is not tagged or published until physical testing is complete and the
  owner explicitly approves the exact commit and publication. Use the
  [v0.2.0 readiness checklist](design/v0.2.0-release-readiness.md).
- Build-only workflow artifacts in this public repository are downloadable by
  anyone with repository access; they are **not private distribution**.

See `HANDOFF.md` (Milestone release handoff) and
`docs/ENGINEERING_CONTRACTS.md` for the enforced build, identity and
publication procedure.
