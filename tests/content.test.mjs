import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { projects } from '../src/content/projects.ts';
import { locales } from '../src/i18n/routes.ts';
import resumes from '../src/content/resumes.json' with { type: 'json' };
import resources from '../src/content/public-assets.json' with { type: 'json' };
import baseline from './content-baseline.json' with { type: 'json' };
import { root } from '../scripts/paths.mjs';
import { join } from 'node:path';

test('approved V1.2 facts, English copy, resumes and PDF bytes remain intact', async () => {
  const sha = value => createHash('sha256').update(value).digest('hex');
  assert.deepEqual(projects.map(project => project.slug), Object.keys(baseline.projects));
  for (const { slug, name, category, status, technologies, links, copy } of projects) {
    const original = baseline.projects[slug];
    assert.equal(sha(JSON.stringify([name, category, status, technologies,
      links.map(l => [l.labelKey, l.url]), copy.en.summary, copy.en.overview, copy.en.features])), original.sha256, slug);
    for (const locale of locales) assert.equal(copy[locale].features.length, original.features, slug);
  }
  for (const locale of locales) {
    assert.equal(sha(JSON.stringify(['head', 'main', 'aside'].map(field => resumes[locale][field]))), baseline.resumes[locale], locale);
  }
  assert.equal(Object.keys(resources.pdfs).length, Object.keys(baseline.pdfs).length);
  for (const file of Object.values(resources.pdfs)) {
    const expected = baseline.pdfs[file.path.split('/').at(-1)];
    assert.equal(file.sha256, expected, file.path);
    assert.equal(sha(await readFile(join(root, 'public', file.path))), expected, file.path);
  }
});

test('approved promotional covers keep the first real project screenshots in the gallery', () => {
  for (const [slug, coverName, firstPhoto] of [
    ['chunkreader', 'promo-small-440x280-cr.png', 'chunkreader-immersive-hd.webp'],
    ['online-album-plugin', 'promo-small-440x280-oap.png', 'screenshot-1-library-en.webp'],
  ]) {
    const project = projects.find(item => item.slug === slug);
    const { cover, gallery } = project.media;
    assert.equal(cover.path, '/images/projects/' + slug + '/' + coverName);
    assert.deepEqual([cover.width, cover.height], [440, 280]);
    assert.match(cover.alt.en, /promotional artwork/);
    assert.equal(new Set(Object.values(cover.alt)).size, 3);
    assert.equal(gallery[0].path, '/images/projects/' + slug + '/' + firstPhoto);
  }
});
