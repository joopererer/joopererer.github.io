const websiteId = 'c48056b0-210d-45d0-b5be-f532ac6533f2';
const trackerUrl = 'https://cloud.umami.is/script.js';
const productionOrigin = 'https://joopererer.com';
const consentKey = 'portfolio-analytics-v1';
const exclusionKey = 'umami.disabled';
const projectEvents = new Set([
  'project_view', 'project_github_click', 'project_website_click', 'project_store_click', 'gallery_open', 'demo_play',
]);
const cvIds = new Set(['general-en', 'general-zh', 'mobile', 'systems', 'web']);
const locales = new Set(['en', 'fr', 'zh']);

export function consentChoice(stored, now = Date.now()) {
  if (!stored) return null;
  try {
    const { choice, expires } = JSON.parse(stored);
    if ((choice === 'allow' || choice === 'deny') && Number.isFinite(expires) && expires > now) {
      return choice;
    }
  } catch {
    // Invalid local preferences never grant consent.
  }
  return null;
}

export function shouldShowBanner({
  enabled,
  isPortfolioPage,
  browserAllows,
  excluded,
  blockedByStorage,
  storedChoice,
  kind,
}) {
  return Boolean(
    enabled &&
    isPortfolioPage &&
    browserAllows &&
    !excluded &&
    !blockedByStorage &&
    storedChoice === null &&
    kind !== 'privacy'
  );
}

export function pageviewPayload(payload, pathname) {
  let referrer = '';
  try {
    const source = new URL(payload.referrer);
    if (source.protocol === 'https:' || source.protocol === 'http:') referrer = source.origin;
  } catch {
    // Empty and same-origin relative referrers carry no external source.
  }
  return {
    website: websiteId,
    hostname: 'joopererer.com',
    url: pathname,
    referrer,
    ...(typeof payload.language === 'string' && /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(payload.language)
      ? { language: payload.language } : {}),
    ...(typeof payload.screen === 'string' && /^\d{1,5}x\d{1,5}$/.test(payload.screen)
      ? { screen: payload.screen } : {}),
  };
}

export function eventData(name, data, context) {
  const { locale, projectId, kind, cvVersions } = context;
  if (!locales.has(locale)) return null;
  if (projectEvents.has(name) && kind === 'project' && projectId) {
    if (name === 'project_store_click') {
      return ['android', 'chrome'].includes(data.platform)
        ? { project_id: projectId, locale, platform: data.platform } : null;
    }
    return { project_id: projectId, locale };
  }
  if (name === 'resume_view' && kind === 'resume') return { locale };
  if ((name === 'cv_preview' || name === 'cv_download') && kind === 'resume') {
    const { cv_id, cv_revision } = data;
    if (cvIds.has(cv_id) && typeof cv_revision === 'string' && /^[a-f0-9]{16}$/.test(cv_revision) &&
      cvVersions.get(cv_id) === cv_revision) return { cv_id, cv_revision, locale };
  }
  if (name === 'contact_click' && ['github', 'linkedin', 'email'].includes(data.channel)) {
    return { channel: data.channel };
  }
  return null;
}

function initializeAnalytics(settings) {
  const canonical = new URL(settings.dataset.analyticsPage);
  const enabled = settings.dataset.analyticsEnabled === 'true';
  const status = settings.querySelector('[data-analytics-status]');
  const allow = settings.querySelector('[data-analytics-choice="allow"]');
  const deny = settings.querySelector('[data-analytics-choice="deny"]');
  const banner = document.querySelector('[data-analytics-banner]');
  const bannerAllow = banner?.querySelector('[data-analytics-choice="allow"]');
  const bannerDeny = banner?.querySelector('[data-analytics-choice="deny"]');
  const context = {
    locale: settings.dataset.locale,
    projectId: settings.dataset.projectId,
    kind: settings.dataset.pageKind,
    cvVersions: new Map([...document.querySelectorAll('option[data-cv-id], #download[data-cv-id]')]
      .map(({ dataset }) => [dataset.cvId, dataset.cvRevision])),
  };
  const viewEvent = { project: 'project_view', resume: 'resume_view' }[context.kind];
  const approvedEvents = new WeakSet();
  const recentActions = new Map();
  let observedView = false;
  let pendingView = false;
  let businessViewSent = false;
  let blockedByStorage = false;
  let trackerRequested = false;
  let trackerReady = false;
  let pageviewSent = false;

  function isPortfolioPage() {
    return canonical.origin === productionOrigin && location.origin === productionOrigin &&
      location.pathname === canonical.pathname && !navigator.webdriver;
  }

  function browserAllowsAnalytics() {
    return navigator.globalPrivacyControl !== true &&
      !['1', 'yes'].includes(String(navigator.doNotTrack ?? window.doNotTrack));
  }

  function consentGranted() {
    if (!enabled || !isPortfolioPage() || !browserAllowsAnalytics() || blockedByStorage) return false;
    try {
      return !localStorage.getItem(exclusionKey) &&
        consentChoice(localStorage.getItem(consentKey)) === 'allow';
    } catch {
      return false;
    }
  }

  function isVisible() {
    return !document.prerendering && document.visibilityState === 'visible';
  }

  function submit(name, data) {
    try {
      const request = name ? window.umami?.track(name, data) : window.umami?.track();
      Promise.resolve(request).catch(() => {});
    } catch {
      // The visitor's navigation or media controls should never wait for the tracker.
    }
  }

  function trackEvent(name, input = {}) {
    if (!trackerReady || !isVisible() || !consentGranted()) return;
    const data = eventData(name, input, context);
    if (!data) return;
    const key = name + JSON.stringify(data);
    const time = performance.now();
    if (time - (recentActions.get(key) ?? -Infinity) < 350) return;
    recentActions.set(key, time);
    approvedEvents.add(data);
    submit(name, data);
  }

  function requestPageview() {
    if (!trackerReady || !isVisible() || !consentGranted()) return;
    if (!pageviewSent) submit();
    if (!viewEvent || !pendingView || businessViewSent) return;
    pendingView = false;
    businessViewSent = true;
    trackEvent(viewEvent);
  }

  function loadTracker() {
    if (trackerRequested) {
      requestPageview();
      return;
    }
    trackerRequested = true;
    window.portfolioAnalyticsBeforeSend = (type, payload) => {
      if (type !== 'event' || !isVisible() || !consentGranted()) return false;
      if (payload.name) {
        if (!approvedEvents.delete(payload.data)) return false;
        const data = eventData(payload.name, payload.data, context);
        return data ? { ...pageviewPayload({}, canonical.pathname), name: payload.name, data } : false;
      }
      if (pageviewSent) return false;
      pageviewSent = true;
      return pageviewPayload(payload, canonical.pathname);
    };
    const script = document.createElement('script');
    script.src = trackerUrl;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    Object.assign(script.dataset, {
      websiteId,
      domains: canonical.hostname,
      autoTrack: 'false',
      excludeSearch: 'true',
      excludeHash: 'true',
      doNotTrack: 'true',
      fetchCredentials: 'omit',
      beforeSend: 'portfolioAnalyticsBeforeSend',
    });
    script.addEventListener('load', () => {
      trackerReady = true;
      requestPageview();
    }, { once: true });
    document.head.append(script);
  }

  function syncBannerLayout() {
    if (!banner || banner.hidden) {
      document.body.classList.remove('has-analytics-banner');
      document.body.style.removeProperty('--analytics-banner-offset');
      return;
    }
    document.body.classList.add('has-analytics-banner');
    const height = Math.ceil(banner.getBoundingClientRect().height);
    if (height > 0) {
      document.body.style.setProperty('--analytics-banner-offset', `${height}px`);
    }
  }

  function updateBanner() {
    if (!banner) return;
    let storedChoice = null;
    let excluded = false;
    try {
      excluded = Boolean(localStorage.getItem(exclusionKey));
      storedChoice = consentChoice(localStorage.getItem(consentKey));
    } catch {
      blockedByStorage = true;
    }
    const visible = shouldShowBanner({
      enabled,
      isPortfolioPage: isPortfolioPage(),
      browserAllows: browserAllowsAnalytics(),
      excluded,
      blockedByStorage,
      storedChoice,
      kind: context.kind,
    });
    banner.hidden = !visible;
    syncBannerLayout();
  }

  function refresh() {
    const granted = consentGranted();
    status.textContent = granted ? settings.dataset.on : settings.dataset.off;
    updateBanner();
    if (!observedView && isVisible()) {
      observedView = true;
      pendingView = granted;
    }
    if (!granted) pendingView = false;
    if (granted && isVisible() && context.kind !== 'privacy') loadTracker();
  }

  function setChoice(choice) {
    const expires = new Date();
    expires.setUTCDate(expires.getUTCDate() + 180);
    try {
      localStorage.setItem(consentKey, JSON.stringify({ choice, expires: expires.getTime() }));
      blockedByStorage = false;
    } catch {
      blockedByStorage = true;
      try { localStorage.removeItem(consentKey); } catch { /* Storage is unavailable. */ }
    }
    if (choice === 'allow' && !businessViewSent && isVisible() && consentGranted()) pendingView = true;
    refresh();
  }

  if (!isPortfolioPage()) return;
  settings.hidden = false;
  if (location.hash === '#analytics-preferences') settings.open = true;
  allow?.addEventListener('click', () => setChoice('allow'));
  deny.addEventListener('click', () => setChoice('deny'));
  bannerAllow?.addEventListener('click', () => setChoice('allow'));
  bannerDeny?.addEventListener('click', () => setChoice('deny'));
  window.addEventListener('resize', syncBannerLayout);
  window.addEventListener('storage', event => {
    if (event.key === consentKey || event.key === exclusionKey || event.key === null) {
      if ((event.key === consentKey && consentChoice(event.newValue) !== 'allow') ||
        (event.key === exclusionKey && event.newValue) || event.key === null) pendingView = false;
      refresh();
    }
  });
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('prerenderingchange', refresh);
  if (context.kind === 'privacy') {
    refresh();
    return;
  }

  function trackLink(event) {
    if (!event.isTrusted || event.defaultPrevented ||
      (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
    const link = event.target.closest?.('a[data-project-event], a[data-cv-event], a[data-contact]');
    if (!link) return;
    const { projectEvent, platform, cvEvent, cvId, cvRevision, contact } = link.dataset;
    if (projectEvent) trackEvent(projectEvent, { platform });
    if (cvEvent) trackEvent(cvEvent, { cv_id: cvId, cv_revision: cvRevision });
    if (contact) trackEvent('contact_click', { channel: contact });
  }

  document.addEventListener('click', trackLink);
  document.addEventListener('auxclick', trackLink);
  const gallery = document.querySelector('[data-gallery] dialog');
  gallery?.addEventListener('portfolio:gallery-open', () => {
    if (gallery.open) trackEvent('gallery_open');
  });
  const video = document.querySelector('[data-gallery] video[controls]');
  if (video) {
    let intent = -Infinity;
    let manualPlay = false;
    let eligiblePlay = false;
    let played = false;
    const rememberIntent = event => {
      if (event.isTrusted) intent = performance.now();
    };
    video.addEventListener('pointerdown', rememberIntent, { capture: true });
    video.addEventListener('keydown', event => {
      if ([' ', 'Enter', 'k', 'K'].includes(event.key)) rememberIntent(event);
    }, { capture: true });
    video.addEventListener('play', event => {
      manualPlay = event.isTrusted && !video.autoplay && performance.now() - intent < 1500;
      eligiblePlay = manualPlay && trackerReady && consentGranted() && isVisible();
      intent = -Infinity;
    });
    video.addEventListener('playing', event => {
      if (!event.isTrusted || !manualPlay || played) return;
      played = true;
      if (eligiblePlay) trackEvent('demo_play');
    });
  }
  refresh();
}

if (typeof document !== 'undefined') {
  const settings = document.querySelector('[data-analytics-page]');
  if (settings) initializeAnalytics(settings);
}
