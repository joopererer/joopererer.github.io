import assert from 'node:assert/strict';
import test from 'node:test';
import { consentChoice, eventData, pageviewPayload, shouldShowBanner } from '../public/portfolio/analytics.js';

test('only an unexpired, explicit stored choice is recognized', () => {
  const now = 100;
  for (const invalid of [null, 'allow', 'null', '{}', '{"choice":"allow","expires":"101"}',
    '{"choice":"allow","expires":100}', '{"choice":"yes","expires":101}']) {
    assert.equal(consentChoice(invalid, now), null);
  }
  assert.equal(consentChoice('{"choice":"allow","expires":101}', now), 'allow');
  assert.equal(consentChoice('{"choice":"deny","expires":101}', now), 'deny');
});

test('business events use the current route identity and only enumerated fields', () => {
  const project = { kind: 'project', projectId: 'unisearch', locale: 'zh' };
  assert.deepEqual(eventData('project_view', { project_id: 'wrong', locale: 'x', email: 'secret' }, project),
    { project_id: 'unisearch', locale: 'zh' });
  assert.deepEqual(eventData('project_store_click', { platform: 'android' }, project),
    { project_id: 'unisearch', locale: 'zh', platform: 'android' });
  assert.equal(eventData('project_store_click', { platform: 'secret' }, project), null);
  assert.equal(eventData('project_view', {}, { ...project, kind: 'projects' }), null);
  assert.deepEqual(eventData('contact_click', { channel: 'email', address: 'secret' }, project), { channel: 'email' });
  assert.equal(eventData('identify', {}, project), null);
});

test('CV events allow only the approved identifier and the exact revision offered by this page', () => {
  const cv = { cv_id: 'mobile', cv_revision: '7657c26d425f96b2' };
  const context = { kind: 'resume', locale: 'fr', cvVersions: new Map([[cv.cv_id, cv.cv_revision]]) };
  assert.deepEqual(eventData('cv_preview', { ...cv, url: 'secret' }, context), { ...cv, locale: 'fr' });
  assert.deepEqual(eventData('resume_view', cv, context), { locale: 'fr' });
  assert.equal(eventData('cv_download', { ...cv, cv_revision: '0123456789abcdef' }, context), null);
  assert.equal(eventData('cv_download', { ...cv, cv_id: 'web' }, context), null);
});

test('consent banner shows only on eligible first visits without an active choice', () => {
  const base = {
    enabled: true,
    isPortfolioPage: true,
    browserAllows: true,
    excluded: false,
    blockedByStorage: false,
    storedChoice: null,
    kind: 'home',
  };
  assert.equal(shouldShowBanner(base), true);
  assert.equal(shouldShowBanner({ ...base, enabled: false }), false);
  assert.equal(shouldShowBanner({ ...base, isPortfolioPage: false }), false);
  assert.equal(shouldShowBanner({ ...base, browserAllows: false }), false);
  assert.equal(shouldShowBanner({ ...base, excluded: true }), false);
  assert.equal(shouldShowBanner({ ...base, blockedByStorage: true }), false);
  assert.equal(shouldShowBanner({ ...base, storedChoice: 'allow' }), false);
  assert.equal(shouldShowBanner({ ...base, storedChoice: 'deny' }), false);
  assert.equal(shouldShowBanner({ ...base, kind: 'privacy' }), false);
});

test('pageviews keep only canonical route, coarse referrer and supported browser metrics', () => {
  const payload = pageviewPayload({
    website: 'other', url: '/?email=someone@example.test#private', hostname: 'other.example',
    referrer: 'https://name:password@referrer.example/private?q=personal#secret',
    language: 'fr-FR', screen: '390x844', title: 'Private title',
    data: { email: 'someone@example.test' }, id: 'private-id', tag: 'arbitrary',
  }, '/fr/projects/unisearch/');
  assert.deepEqual(payload, {
    website: 'c48056b0-210d-45d0-b5be-f532ac6533f2', hostname: 'joopererer.com',
    url: '/fr/projects/unisearch/', referrer: 'https://referrer.example',
    language: 'fr-FR', screen: '390x844',
  });
  assert.deepEqual(pageviewPayload({
    referrer: 'javascript:private', language: 'email@example.test', screen: 'private',
  }, '/'), {
    website: payload.website, hostname: payload.hostname, url: '/', referrer: '',
  });
});
