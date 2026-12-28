export const locales = ['en', 'fr', 'zh'] as const;
export type Locale = typeof locales[number];

export const prefixedLocales = ['fr', 'zh'] as const;
export const htmlLanguage = { en: 'en', fr: 'fr', zh: 'zh-CN' } as const;

export type Page =
  | { kind: 'home' | 'projects' | 'resume' | 'privacy' }
  | { kind: 'project'; slug: string }
  | { kind: 'unisearch-hub' | 'unisearch-android' | 'unisearch-extension' | 'unisearch-support' | 'unisearch-privacy-extension' };

export const isPrivacyPage = (page: Page): boolean =>
  page.kind === 'privacy' || page.kind === 'unisearch-privacy-extension';

export const pageLocales = (page: Page): readonly Locale[] =>
  page.kind === 'unisearch-privacy-extension' ? (['en', 'zh'] as const) : locales;

export const validSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

export function isLocale(value: unknown): value is Locale {
  return locales.some(locale => locale === value);
}

export function routeFor(locale: Locale, page: Page): string {
  const effectiveLocale = page.kind === 'unisearch-privacy-extension' && locale === 'fr' ? 'en' : locale;
  const prefix = effectiveLocale === 'en' ? '' : '/' + effectiveLocale;
  switch (page.kind) {
    case 'home': return prefix + '/';
    case 'projects': return prefix + '/projects/';
    case 'resume': return prefix + '/resume/';
    case 'privacy': return prefix + '/privacy/';
    case 'unisearch-hub': return prefix + '/unisearch/';
    case 'unisearch-android': return prefix + '/unisearch/android/';
    case 'unisearch-extension': return prefix + '/unisearch/extension/';
    case 'unisearch-support': return prefix + '/unisearch/support/';
    case 'unisearch-privacy-extension': return prefix + '/unisearch/privacy/extension/';
    case 'project':
      if (!validSlug(page.slug)) throw new Error('Invalid project slug: ' + page.slug);
      return prefix + '/projects/' + page.slug + '/';
  }
}

export function chooseLocale(preference: unknown, browserLanguages: readonly string[]): Locale {
  if (isLocale(preference)) return preference;
  for (const language of browserLanguages) {
    const languageCode = language.toLowerCase().split('-')[0];
    if (isLocale(languageCode)) return languageCode;
  }
  return 'en';
}

export function entryRedirect(path: string, preference: unknown, browserLanguages: readonly string[]): string | null {
  if (path !== '/') return null;
  const locale = chooseLocale(preference, browserLanguages);
  return locale === 'en' ? null : routeFor(locale, { kind: 'home' });
}

export function isProtectedPath(path: string): boolean {
  const barePath = path.replace(/\/+$/, '');
  return ['/easysave', '/.well-known', '/unisearch-docs'].some(
    prefix => barePath === prefix || barePath.startsWith(prefix + '/'),
  ) || barePath === '/CNAME' || barePath === '/.nojekyll';
}
