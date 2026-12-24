import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { createPreview } from '../scripts/preview.mjs';
import { dist, root } from '../scripts/paths.mjs';
import { sitePages } from '../src/i18n/static-paths.ts';
import { htmlLanguage } from '../src/i18n/routes.ts';

test('loopback preview serves all portfolio routes and legacy production behavior', async t => {
  const server = createPreview(dist).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const addr = 'http://127.0.0.1:' + server.address().port;
  const get = path => fetch(addr + path, { redirect: 'manual' });
  for (const { path, locale } of sitePages) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes('lang="' + htmlLanguage[locale] + '"'), path);
    assert.match(html, /name="robots" content="noindex"/);
    if (path.includes('/projects/unisearch/')) {
      for (const prefix of ['', '/fr', '/zh']) assert.ok(html.includes(prefix + '/projects/unisearch/'));
    }
  }
  for (const path of ['/easysave', '/easysave/privacy']) {
    const response = await get(path + '?test=1');
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), path + '/?test=1');
  }
  for (const [path, file, mime] of [
    ['/easysave/', 'easysave/index.html', 'text/html'],
    ['/easysave/index.html', 'easysave/index.html', 'text/html'],
    ['/easysave/privacy/', 'easysave/privacy/index.html', 'text/html'],
    ['/easysave/privacy/index.html', 'easysave/privacy/index.html', 'text/html'],
    ['/.well-known/assetlinks.json', '.well-known/assetlinks.json', 'application/json'],
    ['/CNAME', 'CNAME', 'application/octet-stream'],
    ['/.nojekyll', '.nojekyll', 'application/octet-stream'],
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('location'), null, path);
    assert.ok(response.headers.get('content-type').startsWith(mime), path);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(join(root, file)), path);
  }
  for (const path of ['/en/', '/projects/not-a-project/', '/unisearch-docs/privacy', '/docs/portfolio/Portfolio_W2B_Assets.zip', '/src/content/projects.ts']) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), /Page not found/);
  }
});
