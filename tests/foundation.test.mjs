import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalog, sampleContent } from '../src/content/projects.ts';
import { featuredSlugs, isPublicLink, validateAsset, validateCatalog, validateProjectContent } from '../src/content/model.ts';
import { chooseLocale, entryRedirect, isProtectedPath, routeFor, validSlug } from '../src/i18n/routes.ts';
import { sitePages } from '../src/i18n/static-paths.ts';

test('slugs are stable and cannot escape project routes', () => {
  assert.equal(validSlug('local-media-ai'), true);
  for (const slug of ['', 'UniSearch', 'a--b', '../easysave', 'a/b', '%2e%2e', 'foo?bar']) {
    assert.equal(validSlug(slug), false);
    assert.throws(() => routeFor('en', { kind: 'project', slug }), /Invalid project slug/);
  }
  assert.throws(() => validateCatalog([...catalog, catalog[0]]), /duplicate slug/);
});

test('V1.2 identities and featured ordering are shared', () => {
  assert.equal(catalog.length, 11);
  const featured = catalog.filter(project => project.featuredOrder !== undefined).sort((a, b) => a.featuredOrder - b.featuredOrder);
  assert.deepEqual(featured.map(project => project.slug), featuredSlugs);
  assert.throws(() => validateCatalog(catalog.map(project => project.slug === 'openpick' ? { ...project, featuredOrder: 1 } : project)), /featured order/);
  assert.throws(() => validateCatalog(catalog.map(project => project.slug === 'openpick' ? { ...project, category: 'Unknown' } : project)), /category/);
  assert.throws(() => validateCatalog(catalog.filter(project => project.slug !== 'easysave')), /Featured order/);
});

test('only public HTTPS links and bounded media paths are accepted', () => {
  assert.equal(isPublicLink('https://www.joopererer.com/easysave/'), true);
  for (const url of ['/easysave/', 'javascript:alert(1)', 'http://example.org/', 'https://localhost/', 'https://192.168.1.1/', 'https://private.local/', 'https://user:pass@example.org/']) {
    assert.equal(isPublicLink(url), false);
  }
  const text = { en: 'Preview', fr: 'Aperçu', zh: '预览' };
  const asset = { path: '/images/projects/unisearch/ai.webp', kind: 'image', width: 1080, height: 1920, alt: text, title: text, source: 'Approved manifest', version: '2.0' };
  assert.doesNotThrow(() => validateAsset(asset, 'image'));
  for (const path of ['/images/projects/../ai.webp', '/images/projects/%2e%2e/ai.webp', '/easysave/ai.webp', '/images/projects/ai.webp?x=1']) {
    assert.throws(() => validateAsset({ ...asset, path }, 'image'), /asset path/);
  }
  assert.throws(() => validateAsset({ ...asset, alt: { ...text, fr: '' } }, 'image'), /fr alt/);
});

test('sample copy requires three complete locales', () => {
  assert.doesNotThrow(() => validateProjectContent(sampleContent));
  assert.throws(() => validateProjectContent({ ...sampleContent, copy: { en: sampleContent.copy.en, fr: sampleContent.copy.fr } }), /zh summary/);
});

test('locale preference precedes the first supported browser language', () => {
  assert.equal(chooseLocale('en', ['fr-FR']), 'en');
  assert.equal(chooseLocale(null, ['de-DE', 'FR-CA', 'zh-CN']), 'fr');
  assert.equal(chooseLocale('invalid', ['ja', 'zh-Hant-TW']), 'zh');
  assert.equal(chooseLocale(undefined, ['es']), 'en');
  assert.equal(entryRedirect('/', null, ['fr-FR']), '/fr/');
  assert.equal(entryRedirect('/', 'en', ['fr-FR']), null);
  for (const path of ['/fr/', '/zh/', '/projects/unisearch/', '/resume/', '/easysave/', '/.well-known/assetlinks.json', '/unisearch-docs/privacy']) {
    assert.equal(entryRedirect(path, 'zh', ['fr']), null, path);
  }
});

test('translated route targets preserve project identity and isolate production paths', () => {
  assert.equal(routeFor('fr', { kind: 'project', slug: 'unisearch' }), '/fr/projects/unisearch/');
  assert.equal(routeFor('zh', { kind: 'project', slug: 'unisearch' }), '/zh/projects/unisearch/');
  assert.equal(routeFor('en', { kind: 'project', slug: 'easysave' }), '/projects/easysave/');
  assert.equal(new Set(sitePages.map(({ path }) => path)).size, 59);
  for (const path of [
    '/unisearch/', '/fr/unisearch/', '/zh/unisearch/',
    '/unisearch/android/', '/fr/unisearch/android/', '/zh/unisearch/android/',
    '/unisearch/extension/', '/fr/unisearch/extension/', '/zh/unisearch/extension/',
    '/unisearch/support/', '/fr/unisearch/support/', '/zh/unisearch/support/',
    '/unisearch/privacy/extension/', '/zh/unisearch/privacy/extension/',
  ]) {
    assert.ok(sitePages.some(page => page.path === path), path);
    assert.equal(isProtectedPath(path), false, path);
  }
  assert.equal(sitePages.some(page => page.path === '/fr/unisearch/privacy/extension/'), false);
  for (const locale of ['en', 'fr', 'zh']) {
    const path = routeFor(locale, { kind: 'privacy' });
    assert.ok(sitePages.some(page => page.locale === locale && page.path === path));
    assert.equal(isProtectedPath(path), false);
  }
  for (const { path } of sitePages) {
    assert.equal(isProtectedPath(path), false, path);
    assert.equal(path.startsWith('/en/'), false, path);
  }
  for (const path of ['/easysave', '/easysave/privacy/', '/.well-known/assetlinks.json', '/unisearch-docs/privacy', '/CNAME', '/.nojekyll']) {
    assert.equal(isProtectedPath(path), true, path);
  }
});
