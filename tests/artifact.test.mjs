import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { artifactFiles, copyLegacy, legacyFiles, pageFiles, verifyDist, verifyLegacySource } from '../scripts/artifact.mjs';
import { root } from '../scripts/paths.mjs';
import { crawlFiles } from '../scripts/crawl-files.mjs';

async function fixture(t) {
  const temp = await mkdtemp(join(root, '.w3a-build-test-'));
  t.after(async () => {
    assert.equal(resolve(dirname(temp)), resolve(root));
    assert.match(basename(temp), /^\.w3a-build-test-/);
    await rm(temp, { recursive: true, force: true });
  });
  const source = join(temp, 'source');
  const output = join(temp, 'output');
  await mkdir(output);
  for (const [file, content] of Object.entries(crawlFiles(false))) await writeFile(join(output, file), content);
  await cp(join(root, 'index.html'), join(source, 'index.html'));
  await cp(join(root, 'public'), join(source, 'public'), { recursive: true });
  await cp(join(root, 'public'), output, { recursive: true });
  for (const relative of legacyFiles) {
    const target = join(source, relative);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(root, relative), target);
  }
  return { source, output };
}

test('copy and verify all protected files without changing bytes', async t => {
  const { source, output } = await fixture(t);
  for (const file of pageFiles) {
    await mkdir(dirname(join(output, file)), { recursive: true });
    await writeFile(join(output, file), '<meta name="robots" content="noindex"><h1>Foundation</h1>');
  }
  await copyLegacy(source, output);
  assert.equal(await verifyDist(source, output), artifactFiles.length);
  for (const file of legacyFiles) assert.deepEqual(await readFile(join(source, file)), await readFile(join(output, file)));
  await writeFile(join(output, '.nojekyll'), 'altered');
  await assert.rejects(verifyDist(source, output), /baseline/);
});

test('given an occupied production path, copy fails before writing anything else', async t => {
  const { source, output } = await fixture(t);
  await mkdir(join(output, 'easysave'));
  await writeFile(join(output, 'easysave/index.html'), 'collision');
  await assert.rejects(copyLegacy(source, output), /collision/);
  assert.equal(await readFile(join(output, 'easysave/index.html'), 'utf8'), 'collision');
  await assert.rejects(readFile(join(output, 'CNAME')), /ENOENT/);
});

test('source changes and unexpected existing production files fail closed', async t => {
  const { source } = await fixture(t);
  await writeFile(join(source, 'easysave', 'unexpected.txt'), 'unexpected');
  await assert.rejects(verifyLegacySource(source), /Unexpected/);
  await rm(join(source, 'easysave', 'unexpected.txt'));
  await rm(join(source, 'CNAME'));
  await assert.rejects(verifyLegacySource(source), /ENOENT|Missing/);
});

test('artifact verifier denies documentation, archives and any unlisted content', async t => {
  const { source, output } = await fixture(t);
  for (const file of pageFiles) {
    await mkdir(dirname(join(output, file)), { recursive: true });
    await writeFile(join(output, file), '<meta name="robots" content="noindex"><h1>Foundation</h1>');
  }
  await copyLegacy(source, output);
  await writeFile(join(output, 'Portfolio_W2B_Assets.zip'), 'unexpected');
  await assert.rejects(verifyDist(source, output), /Unexpected/);
});

test('verified page names cannot bypass the W3-A embedded-content check', async t => {
  const { source, output } = await fixture(t);
  for (const file of pageFiles) {
    await mkdir(dirname(join(output, file)), { recursive: true });
    await writeFile(join(output, file), '<meta name="robots" content="noindex">');
  }
  await copyLegacy(source, output);
  await writeFile(join(output, 'index.html'), '<meta name="robots" content="noindex"><a href="data:application/pdf;base64,ZW1iZWRkZWQ=">PDF</a>');
  await assert.rejects(verifyDist(source, output), /Unapproved embedded content/);
});
