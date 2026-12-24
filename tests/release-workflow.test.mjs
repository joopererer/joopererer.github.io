import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { parse } from 'yaml';

const workflow = file => parse(readFileSync(new URL('../.github/workflows/' + file, import.meta.url), 'utf8'));
const release = workflow('portfolio-release.yml');
const checks = workflow('portfolio-checks.yml');
const originGuard = "github.event_name == 'workflow_dispatch' && github.repository == 'joopererer/joopererer.github.io' && github.ref == 'refs/heads/master' && github.run_attempt == 1";

test('ordinary CI is read-only and tests both modes, while releases require a first master dispatch', () => {
  assert.deepEqual(Object.keys(checks.on).sort(), ['pull_request', 'push']);
  assert.deepEqual(checks.permissions, { contents: 'read' });
  assert.deepEqual(checks.jobs.checks.strategy.matrix.analytics, ['false', 'true']);
  assert.ok(Object.values(checks.jobs).every(job => !job.environment && !job.permissions));
  assert.deepEqual(Object.keys(release.on), ['workflow_dispatch']);
  const inputs = release.on.workflow_dispatch.inputs;
  assert.deepEqual(Object.keys(inputs).sort(), ['analytics_enabled', 'deploy', 'restore_archive_asset_id', 'restore_v20']);
  for (const name of ['analytics_enabled', 'deploy', 'restore_v20']) {
    assert.equal(inputs[name].type, 'boolean');
    assert.equal(inputs[name].default, false);
  }
  assert.equal(inputs.restore_archive_asset_id.default, '');
  assert.deepEqual(release.permissions, {});
  assert.equal(release.jobs.build.if, originGuard);
  assert.equal(release.jobs.deploy.if, 'inputs.deploy && ' + originGuard);
  assert.equal(release.jobs.deploy.needs, 'build');
  assert.equal(release.jobs.deploy.environment.name, 'github-pages');
  assert.equal(release.concurrency['cancel-in-progress'], false);
});

test('the verified exact artifact and same-run approval gate the deployment', () => {
  const build = release.jobs.build;
  const deploy = release.jobs.deploy;
  assert.deepEqual(build.permissions, { contents: 'read', actions: 'read' });
  assert.deepEqual(deploy.permissions, { actions: 'read', pages: 'write', 'id-token': 'write' });
  const checkout = build.steps.find(step => step.uses?.startsWith('actions/checkout@'));
  assert.equal(checkout.with.ref, '${{ github.sha }}');
  const candidate = build.steps.find(step => step.name === 'Build and verify the release candidate');
  assert.equal(candidate.env.PUBLIC_ANALYTICS_ENABLED, '${{ inputs.analytics_enabled }}');
  assert.match(candidate.run, /prepare-pages-release\.mjs/);
  assert.equal(build.steps.find(step => step.id === 'upload').with['include-hidden-files'], true);
  const uploaded = '${{ steps.upload.outputs.artifact_id || steps.upload_restore.outputs.artifact-id }}';
  assert.equal(build.outputs.pages_artifact_id, uploaded);
  assert.equal(build.steps.find(step => step.id === 'download').env.PAGES_ARTIFACT_ID, uploaded);
  const restoration = build.steps.find(step => step.id === 'upload_restore');
  assert.equal(restoration.if, 'inputs.restore_v20');
  assert.match(restoration.with.path, /\/restore\/artifact\.tar$/);
  assert.equal(restoration.with.name, 'github-pages');
  assert.match(build.steps.find(step => step.name?.includes('uploaded tar')).run, /verify-pages-archive\.py/);
  const gate = deploy.steps[0];
  assert.equal(gate.env.ANALYTICS_APPROVED_SHA, '${{ vars.PORTFOLIO_ANALYTICS_APPROVED_SHA }}');
  assert.match(gate.run, /"\$ANALYTICS_ENABLED" == true/);
  assert.match(gate.run, /"\$ANALYTICS_APPROVED_SHA" != "\$GITHUB_SHA"/);
  assert.match(gate.run, /\$GITHUB_RUN_ID\/approvals/);
  assert.match(gate.run, /\.user\.login == "joopererer"/);
  assert.match(gate.run, /\.total_count == 1/);
  assert.match(gate.run, /\.digest == \$digest/);
  assert.equal(deploy.steps[1].with.artifact_name, 'github-pages');
  for (const job of [build, deploy, checks.jobs.checks]) {
    for (const { uses } of job.steps) {
      if (uses) assert.match(uses, /@[0-9a-f]{40}$/);
    }
  }
});

test('the executable deployment gate rejects missing SHA, mismatch, missing approval and replaced artifact',
  { skip: process.platform !== 'linux' }, () => {
    const gate = release.jobs.deploy.steps[0].run;
    const sha = 'a'.repeat(40);
    const zip = 'e'.repeat(64);
    const approvals = [{ state: 'approved', user: { login: 'joopererer' }, environments: [
      { id: 13276129309, name: 'github-pages' },
    ] }];
    const artifacts = { total_count: 1, artifacts: [
      { id: 20, name: 'github-pages', expired: false, workflow_run: { id: 10 }, digest: 'sha256:' + zip },
    ] };
    const mock = `gh() {
      case "$2" in
        */approvals) printf '%s\\n' "$MOCK_APPROVALS";;
        */artifacts\?name=github-pages) printf '%s\\n' "$MOCK_ARTIFACTS";;
        *) return 9;;
      esac
    }`;
    const check = (settings, expected) => {
      const inputs = {
        GITHUB_REPOSITORY: 'joopererer/joopererer.github.io', GITHUB_RUN_ID: '10', GITHUB_SHA: sha,
        EXPECTED_ARTIFACT_ID: '20', EXPECTED_ZIP_SHA256: zip, ANALYTICS_ENABLED: 'true', ANALYTICS_APPROVED_SHA: sha,
        MOCK_APPROVALS: JSON.stringify(approvals), MOCK_ARTIFACTS: JSON.stringify(artifacts),
        ...settings,
      };
      const result = spawnSync('bash', ['-c', mock + '\n' + gate], { env: { ...process.env, ...inputs }, encoding: 'utf8' });
      assert.equal(result.status, expected, result.stdout + result.stderr);
    };
    check({ ANALYTICS_APPROVED_SHA: '' }, 1);
    check({ ANALYTICS_APPROVED_SHA: 'b'.repeat(40) }, 1);
    check({ GITHUB_SHA: 'short', ANALYTICS_APPROVED_SHA: 'short' }, 1);
    check({ MOCK_APPROVALS: '[]' }, 1);
    check({ EXPECTED_ARTIFACT_ID: '21' }, 1);
    check({ ANALYTICS_ENABLED: 'false', ANALYTICS_APPROVED_SHA: '' }, 0);
    check({}, 0);
  });
