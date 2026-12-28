import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createPreview } from '../scripts/preview.mjs';
import { artifactFiles, verifyDist } from '../scripts/artifact.mjs';
import { root, dist, productionDist } from '../scripts/paths.mjs';
import { sitePages } from '../src/i18n/static-paths.ts';
import { alternateUrls, siteOrigin } from '../src/i18n/seo.ts';
import { htmlLanguage } from '../src/i18n/routes.ts';

const requests = new Set(artifactFiles.map(name => '/' + name));
for (const { path } of sitePages) requests.add(path);
for (const path of ['/easysave/', '/easysave/privacy/']) requests.add(path);

test('development and production keep distinct index modes, synchronized metadata and valid URLs', async t => {
  for (const [output, production] of [[dist, false], [productionDist, true]]) {
    await verifyDist(root, output, { production });
    const server = createPreview(output).listen(0, '127.0.0.1');
    t.after(() => new Promise(resolve => server.close(resolve)));
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const get = path => fetch(base + path, { redirect: 'manual' });
    const titles = new Set();
    const descriptions = new Set();
    const resources = new Set();

    for (const { locale, page, path } of sitePages) {
      const response = await get(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      const head = html.split('</head>')[0];
      assert.match(head, new RegExp('<html lang="' + htmlLanguage[locale] + '"'));
      assert.equal(head.includes('content="noindex"'), !production, path);
      const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
      const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
      assert.ok(title && description && !titles.has(title) && !descriptions.has(description), path);
      titles.add(title);
      descriptions.add(description);
      const canonical = siteOrigin + path;
      assert.ok(head.includes('<link rel="canonical" href="' + canonical + '"'), path);
      assert.ok(head.includes('<meta property="og:url" content="' + canonical + '"'), path);
      const image = head.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      assert.ok(image?.startsWith(siteOrigin + '/images/'), path);
      assert.match(head, /property="og:image:alt" content="[^"]+"/);
      resources.add(new URL(image).pathname);
      assert.deepEqual([...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
        .map(([, lang, href]) => ({ lang, href })), alternateUrls(page), path);

      for (const [, attribute, raw] of html.matchAll(/\b(href|src|srcset)="([^"]+)"/g)) {
        const urls = attribute === 'srcset' ? raw.split(',').map(item => item.trim().split(/\s+/)[0]) : [raw];
        for (const url of urls) {
          if (url.startsWith('#')) {
            assert.ok(html.includes('id="' + url.slice(1) + '"'), url);
            continue;
          }
          if (url.startsWith('mailto:') || url === 'data:,') continue;
          const link = new URL(url.replaceAll('&amp;', '&'), siteOrigin + path);
          if (link.origin !== siteOrigin) continue;
          assert.ok(requests.has(link.pathname), path + ' → ' + link.pathname);
          if (attribute !== 'href' || link.pathname.startsWith('/images/') || link.pathname.startsWith('/resumes/')) resources.add(link.pathname);
        }
      }
    }

    const sitemapResponse = await get('/sitemap.xml');
    assert.match(sitemapResponse.headers.get('content-type'), /application\/xml/);
    const sitemap = await sitemapResponse.text();
    assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, href]) => href),
      sitePages.map(({ path }) => siteOrigin + path));
    assert.equal(
      [...sitemap.matchAll(/<xhtml:link /g)].length,
      sitePages.reduce((sum, { page }) => sum + alternateUrls(page).length, 0),
    );
    const robots = await (await get('/robots.txt')).text();
    assert.equal(robots.includes(siteOrigin + '/sitemap.xml'), production);
    assert.equal((await get('/nonexistent/')).status, 404);
    assert.equal((await get('/unisearch-docs/privacy')).status, 404);
    for (const path of resources) {
      const response = await fetch(base + path, { method: 'HEAD' });
      assert.equal(response.status, 200, path);
      assert.ok(Number(response.headers.get('content-length')) > 0, path);
    }
  }
});
