# Releases and signed-build ledger

This is the canonical record of signed Android builds that have been distributed,
including build-only testing APKs that never become a GitHub Release. The GitHub
Release history alone is **not** a complete distribution ledger.

## Highest distributed signed build

Highest distributed versionCode: **1547**

| VersionCode | versionName | Source | Distribution |
| --- | --- | --- | --- |
| 1547 | 1.0.1547 | Automatic post-#487 release run `47778163170` (attempt 2) | Signed APK/AAB artifacts; not a GitHub Release |

No build-only main/tag APK has been distributed yet.

## Rule

- Record every distributed signed APK here with its versionCode and source.
- Before creating a milestone tag, the tag commit must be **later** than the
  recorded build's commit and its commit-count versionCode must be **higher**
  than the highest recorded versionCode. Do not rely on the GitHub Release list
  to prove this.
- Milestone tags are annotated `vMAJOR.MINOR.PATCH` tags on `main`; the tag
  message is the release notes. Pre-1.0.0 tags publish as GitHub pre-releases.
- Publication is owner-authorised only. TI1–TI5 are delivered; APK1 is the
  remaining Android navigation closeout. `v0.2.0` is not tagged or published
  until APK1 is delivered and the owner explicitly approves the exact commit
  and publication. Use the [v0.2.0 readiness checklist](design/v0.2.0-release-readiness.md).
- Build-only workflow artifacts in this public repository are downloadable by
  anyone with repository access; they are **not private distribution**.

See `HANDOFF.md` (Milestone release handoff) and
`docs/ENGINEERING_CONTRACTS.md` for the enforced build, identity and
publication procedure.
