// =============================================================================
// ANDROID RELEASE ARTIFACT VERIFICATION
//
// The signed APK and AAB must carry the fixed application ID, the guard's
// versionName/versionCode and the existing release certificate. These tests pin
// the parsers and the mismatch matrix; the workflow runs the same module against
// the real signed files before any publication.
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normaliseFingerprint, parseApkSignerCertificates, parseBadgingPackage,
  parseBundleManifest, parseKeytoolFingerprints, verifyArtifactMetadata,
  describeApkSignerOutput,
} from '../scripts/verify-android-release.mjs';
import {
  RELEASE_APPLICATION_ID, RELEASE_CERTIFICATE_SHA256,
} from '../scripts/lib/release-version.mjs';

const EXPECTED = {
  appId: RELEASE_APPLICATION_ID,
  versionCode: 1600,
  versionName: '0.2.0',
  certSha256: RELEASE_CERTIFICATE_SHA256,
};
const FINGERPRINT = RELEASE_CERTIFICATE_SHA256.match(/../g).join(':');

test('aapt2 badging yields the embedded package, versionCode and versionName', () => {
  const output = "package: name='com.mjb96.openhybrid' versionCode='1600' versionName='0.2.0' platformBuildVersionName='16' platformBuildVersionCode='36' compileSdkVersion='36'\n";
  assert.deepEqual(parseBadgingPackage(output), {
    appId: 'com.mjb96.openhybrid', versionCode: 1600, versionName: '0.2.0',
  });
  assert.equal(parseBadgingPackage('not badging'), null);
});

test('bundletool manifest output yields independent AAB metadata', () => {
  const output = '<manifest xmlns:android="http://schemas.android.com/apk/res/android" android:compileSdkVersion="36" android:versionCode="1600" android:versionName="0.2.0" package="com.mjb96.openhybrid" platformBuildVersionCode="36">\n  <uses-sdk android:minSdkVersion="26"/>\n</manifest>';
  assert.deepEqual(parseBundleManifest(output), {
    appId: 'com.mjb96.openhybrid', versionCode: 1600, versionName: '0.2.0',
  });
  assert.equal(parseBundleManifest('<not-a-manifest/>'), null);
});

test('apksigner and keytool fingerprints normalise to the same certificate', () => {
  const apk = `Signer #1 certificate DN: CN=Test\nSigner #1 certificate SHA-256 digest: ${RELEASE_CERTIFICATE_SHA256}\n`;
  assert.deepEqual(parseApkSignerCertificates(apk), [RELEASE_CERTIFICATE_SHA256]);
  assert.deepEqual(parseKeytoolFingerprints(`Certificate[1]:\nSHA256: ${FINGERPRINT}\n`), [RELEASE_CERTIFICATE_SHA256]);
  assert.equal(normaliseFingerprint(FINGERPRINT.toUpperCase()), RELEASE_CERTIFICATE_SHA256);
});

test('build-tools 37 V2/V3 signer output is parsed instead of read as unsigned', () => {
  const v2 = `Verifies\nVerified using v1 scheme (JAR signing): false\nVerified using v2 scheme (APK Signature Scheme v2): true\nV2 Signer: certificate DN: CN=Test\nV2 Signer: certificate SHA-256 digest: ${FINGERPRINT}\nV2 Signer: certificate SHA-1 digest: ${'ab:'.repeat(19)}ab\n`;
  assert.deepEqual(parseApkSignerCertificates(v2), [RELEASE_CERTIFICATE_SHA256]);
  const v30 = `V3.0 Signer: certificate DN: CN=Test\nV3.0 Signer: certificate SHA-256 digest: ${FINGERPRINT}\n`;
  assert.deepEqual(parseApkSignerCertificates(v30), [RELEASE_CERTIFICATE_SHA256]);
  assert.deepEqual(verifyArtifactMetadata({
    appId: EXPECTED.appId,
    versionCode: EXPECTED.versionCode,
    versionName: EXPECTED.versionName,
    aabAppId: EXPECTED.appId,
    aabVersionCode: EXPECTED.versionCode,
    aabVersionName: EXPECTED.versionName,
    aabSignatureValid: true,
    apkCertificates: parseApkSignerCertificates(v2),
    aabCertificates: [RELEASE_CERTIFICATE_SHA256],
    expected: EXPECTED,
  }), []);
  const multi = `V2 Signer #1: certificate SHA-256 digest: ${FINGERPRINT}\nV2 Signer #2: certificate SHA-256 digest: ${'ab:'.repeat(19)}ab\n`;
  assert.equal(parseApkSignerCertificates(multi).length, 2);
});

test('an unparseable apksigner output stays fail-closed and reports only a safe shape', () => {
  assert.deepEqual(parseApkSignerCertificates('DOES NOT VERIFY'), []);
  const diagnostic = describeApkSignerOutput('DOES NOT VERIFY\n');
  assert.match(diagnostic, /lines=1/);
  assert.match(diagnostic, /signerLabels=none/);
  assert.doesNotMatch(diagnostic, /[0-9a-f]{64}/i);
});

test('the correct metadata and certificate pass', () => {
  assert.deepEqual(verifyArtifactMetadata({
    appId: EXPECTED.appId,
    versionCode: EXPECTED.versionCode,
    versionName: EXPECTED.versionName,
    aabAppId: EXPECTED.appId,
    aabVersionCode: EXPECTED.versionCode,
    aabVersionName: EXPECTED.versionName,
    aabSignatureValid: true,
    apkCertificates: [RELEASE_CERTIFICATE_SHA256],
    aabCertificates: [RELEASE_CERTIFICATE_SHA256],
    expected: EXPECTED,
  }), []);
});

test('a wrong application ID, version or certificate fails closed', () => {
  const base = {
    appId: EXPECTED.appId,
    versionCode: EXPECTED.versionCode,
    versionName: EXPECTED.versionName,
    aabAppId: EXPECTED.appId,
    aabVersionCode: EXPECTED.versionCode,
    aabVersionName: EXPECTED.versionName,
    aabSignatureValid: true,
    apkCertificates: [RELEASE_CERTIFICATE_SHA256],
    aabCertificates: [RELEASE_CERTIFICATE_SHA256],
    expected: EXPECTED,
  };
  assert.match(verifyArtifactMetadata({ ...base, appId: 'com.example.wrong' }).join('\n'), /application ID/);
  assert.match(verifyArtifactMetadata({ ...base, versionCode: 1599 }).join('\n'), /versionCode/);
  assert.match(verifyArtifactMetadata({ ...base, versionName: '0.2.1' }).join('\n'), /versionName/);
  assert.match(verifyArtifactMetadata({ ...base, apkCertificates: ['ab'.repeat(32)] }).join('\n'), /APK signing certificate/);
  assert.match(verifyArtifactMetadata({ ...base, aabCertificates: [] }).join('\n'), /AAB signing certificate/);
  assert.match(verifyArtifactMetadata({ ...base, apkCertificates: [] }).join('\n'), /APK signing certificate/);
  assert.match(verifyArtifactMetadata({ ...base, aabAppId: 'com.example.wrong' }).join('\n'), /AAB application ID/);
  assert.match(verifyArtifactMetadata({ ...base, aabVersionCode: 1599 }).join('\n'), /AAB versionCode/);
  assert.match(verifyArtifactMetadata({ ...base, aabVersionName: '0.2.1' }).join('\n'), /AAB versionName/);
  assert.match(verifyArtifactMetadata({ ...base, aabSignatureValid: false }).join('\n'), /AAB signature/);
});
