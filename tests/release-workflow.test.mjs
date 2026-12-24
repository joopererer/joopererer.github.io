import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
  assert.deepEqual(Object.keys(inputs).sort(), ['analytics_enabled', 'deploy']);
  for (const input of Object.values(inputs)) {
    assert.equal(input.type, 'boolean');
    assert.equal(input.default, false);
  }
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
  assert.equal(build.steps.find(step => step.id === 'download').env.PAGES_ARTIFACT_ID, '${{ steps.upload.outputs.artifact_id }}');
  assert.match(build.steps.find(step => step.name?.includes('uploaded tar')).run, /verify-pages-archive\.py/);
  const gate = deploy.steps[0];
  assert.equal(gate.env.ANALYTICS_APPROVED_SHA, '${{ vars.PORTFOLIO_ANALYTICS_APPROVED_SHA }}');
  assert.match(gate.run, /"\$ANALYTICS_ENABLED" == true && "\$ANALYTICS_APPROVED_SHA" != "\$GITHUB_SHA"/);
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
