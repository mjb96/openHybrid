import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');

function jobBlock(source, name) {
  const lines = source.split(/\r?\n/);
  const start = lines.findIndex((line) => line === `  ${name}:`);
  if (start < 0) return '';
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index++) {
    if (/^  [A-Za-z0-9_-]+:\s*$/.test(lines[index])) { end = index; break; }
  }
  return lines.slice(start, end).join('\n');
}

function requireText(errors, source, pattern, message) {
  if (!pattern.test(source)) errors.push(message);
}

export function validateWorkflowSources({ verify, release, packageJson }) {
  const errors = [];
  let pkg = {};
  try { pkg = JSON.parse(packageJson); }
  catch { errors.push('package.json must remain valid JSON'); }
  const verifyScript = pkg.scripts?.verify || '';
  const browserScript = pkg.scripts?.['browser:verify'] || '';
  const reportScript = pkg.scripts?.['browser:reports'] || '';
  for (const required of ['typecheck', 'precache:check', 'workflow:check', 'npm test', 'smoke']) {
    if (!verifyScript.includes(required)) errors.push(`npm run verify must include ${required}`);
  }
  if (!browserScript.includes('scripts/run-browser-checks.mjs')) {
    errors.push('browser:verify must run the required browser-check runner');
  }
  if (!reportScript.includes('scripts/verify-browser-shard-reports.mjs')) {
    errors.push('browser:reports must run the shard-report verifier');
  }
  if (!pkg.devDependencies?.playwright || /^[~^]/.test(pkg.devDependencies.playwright)) {
    errors.push('Playwright must be an exact pinned dev dependency');
  }
  requireText(errors, verify, /^\s+workflow_call:\s*$/m, 'verify.yml must be reusable via workflow_call');

  // Static verification runs once, without Chromium. It must keep every JS gate
  // `npm run verify` owns, including type, precache, workflow and unit tests.
  const webStatic = jobBlock(verify, 'web-static');
  requireText(errors, webStatic, /run:\s*npm ci\b/, 'static verification must install the lockfile with npm ci');
  requireText(errors, webStatic, /run:\s*npm run verify\b/, 'static verification must run the full JS verification');

  // Browser checks run as three duration-balanced shards, each with its own
  // Chromium install, retry policy and machine-readable report.
  const browser = jobBlock(verify, 'browser');
  requireText(errors, browser, /fail-fast:\s*false/, 'browser matrix must not cancel the other shards');
  requireText(errors, browser, /shard:\s*\[1,\s*2,\s*3\]/, 'browser checks must run on three shards');
  requireText(errors, browser, /run:\s*npm ci\b/, 'browser shards must install the lockfile with npm ci');
  requireText(errors, browser, /npx playwright install --with-deps chromium/, 'browser shards must install Chromium');
  requireText(errors, browser, /npm run browser:verify -- --shard=/, 'browser shards must run the required real-browser suite');
  requireText(errors, browser, /--report=/, 'browser shards must write a verifiable report');
  requireText(errors, browser, /actions\/upload-artifact@/, 'browser shards must upload their report');
  requireText(errors, browser, /name:\s*browser-report-\$\{\{\s*github\.run_id\s*\}\}-\$\{\{\s*github\.run_attempt\s*\}\}/,
    'browser report artifacts must be scoped to run id and attempt');
  requireText(errors, browser, /browser-reports\/shard-\$\{SHARD\}-attempt-\$\{RUN_ATTEMPT\}\.json/,
    'browser reports must use an attempt-scoped filename');

  // ONE aggregate check. It downloads every report and validates them against
  // the authoritative inventory before it can pass.
  const web = jobBlock(verify, 'web');
  requireText(errors, web, /name:\s*Web verification\s*$/m, 'the aggregate job must be named Web verification');
  requireText(errors, web, /if:\s*always\(\)\s*\n\s*needs:\s*\[web-static,\s*browser\]/,
    'the aggregate job must run even when a dependency fails');
  requireText(errors, web, /needs:\s*\[web-static,\s*browser\]/, 'Web verification must aggregate static and browser checks');
  requireText(errors, web, /actions\/download-artifact@/, 'the aggregate job must download every shard report');
  requireText(errors, web, /npm run browser:reports/, 'the aggregate job must verify every check ran exactly once');
  requireText(errors, web, /browser-reports\/shard-\*-attempt-\*\.json/,
    'the aggregate must read every attempt-scoped shard report');
  requireText(errors, web, /needs\.web-static\.result != 'success' \|\| needs\.browser\.result != 'success'/,
    'the aggregate job must fail when either dependency does not pass');

  const android = jobBlock(verify, 'android');
  requireText(errors, android, /run:\s*npm ci\b/, 'Android verification must install locked web dependencies');
  requireText(errors, android, /testDebugUnitTest/, 'Android verification must run JVM tests');
  requireText(errors, android, /lintDebug/, 'Android verification must run lint');
  requireText(errors, android, /assembleDebug/, 'Android verification must assemble a debug APK');

  const releaseVerify = jobBlock(release, 'verify');
  const build = jobBlock(release, 'build');
  requireText(errors, releaseVerify, /uses:\s*\.\/\.github\/workflows\/verify\.yml/, 'Release must call required verification');
  requireText(errors, build, /needs:\s*verify/, 'Signed release build must depend on verification');
  requireText(errors, build, /assembleRelease bundleRelease/, 'Signed release must build APK and AAB artifacts');

  return errors;
}

export function loadWorkflowSources(root = ROOT) {
  const workflowDir = resolve(root, '.github/workflows');
  for (const retired of ['test.yml', 'android.yml', 'pages.yml']) {
    if (existsSync(resolve(workflowDir, retired))) {
      throw new Error(`${retired} must be retired; verify.yml owns required checks and Cloudflare Workers owns production`);
    }
  }
  return {
    verify: readFileSync(resolve(workflowDir, 'verify.yml'), 'utf8'),
    release: readFileSync(resolve(workflowDir, 'release-aab.yml'), 'utf8'),
    packageJson: readFileSync(resolve(root, 'package.json'), 'utf8'),
  };
}

function main() {
  const errors = validateWorkflowSources(loadWorkflowSources());
  if (errors.length) {
    console.error('Workflow gate verification failed:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  console.log('Workflow gates verified: sharded browser checks aggregate once, Android and signed releases require verification.');
}

if (import.meta.url === `file://${process.argv[1]}`) main();
