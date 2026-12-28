import { htmlLanguage, pageLocales, routeFor, type Locale, type Page } from './routes.ts';
import { projectBySlug } from '../content/projects.ts';
import assets from '../content/public-assets.json' with { type: 'json' };
import { messages } from './messages.ts';
import { translate } from './site-copy.ts';
import { privacyCopy } from './privacy-copy.ts';
import { uniSearchCopy } from './unisearch-copy.ts';
import { uniSearchExtPrivacyCopy } from './unisearch-privacy-copy.ts';

export const siteOrigin = 'https://joopererer.com';
const socialLocales = { en: 'en_US', fr: 'fr_FR', zh: 'zh_CN' } as const;

export const publicUrl = (locale: Locale, page: Page) => siteOrigin + routeFor(locale, page);

export function alternateUrls(page: Page) {
  const supported = pageLocales(page);
  return [
    ...supported.map(locale => ({ lang: htmlLanguage[locale], href: publicUrl(locale, page) })),
    { lang: 'x-default', href: publicUrl('en', page) },
  ];
}

export function pageMetadata(locale: Locale, page: Page) {
  const ui = translate(locale);
  const project = page.kind === 'project' ? projectBySlug.get(page.slug) : undefined;
  const supported = pageLocales(page);
  let title: string;
  let description: string;
  if (project) {
    title = project.name + ' · ' + messages[locale].projects;
    description = project.copy[locale].summary;
  } else if (page.kind === 'home') {
    title = ui.lead.replace(/。$/, '').replace(/\.$/, '');
    description = ui.intro;
  } else if (page.kind === 'privacy') {
    title = privacyCopy[locale].title;
    description = privacyCopy[locale].intro;
  } else if (page.kind === 'unisearch-hub') {
    title = uniSearchCopy[locale].hub.metaTitle;
    description = uniSearchCopy[locale].hub.metaDesc;
  } else if (page.kind === 'unisearch-android') {
    title = uniSearchCopy[locale].android.metaTitle;
    description = uniSearchCopy[locale].android.metaDesc;
  } else if (page.kind === 'unisearch-extension') {
    title = uniSearchCopy[locale].extension.metaTitle;
    description = uniSearchCopy[locale].extension.metaDesc;
  } else if (page.kind === 'unisearch-support') {
    title = uniSearchCopy[locale].support.metaTitle;
    description = uniSearchCopy[locale].support.metaDesc;
  } else if (page.kind === 'unisearch-privacy-extension') {
    const loc = locale === 'zh' ? 'zh' : 'en';
    title = uniSearchExtPrivacyCopy[loc].metaTitle;
    description = uniSearchExtPrivacyCopy[loc].metaDesc;
  } else {
    title = messages[locale][page.kind as 'projects' | 'resume'];
    description = page.kind === 'projects' ? ui.catalogDesc : ui.resumeDesc;
  }
  const projectImage = project?.media.cover ?? project?.visual.phone ?? project?.media.icon;
  const image = projectImage
    ? { ...projectImage, alt: projectImage.alt[locale] }
    : { ...assets.images['site/portfolio-share.png'], alt: 'Jiawei LI · Joopererer' };
  return {
    title: title + ' | Jiawei LI',
    description,
    canonical: publicUrl(locale, page),
    alternates: alternateUrls(page),
    image,
    socialLocale: socialLocales[locale],
    socialAlternates: supported.filter(option => option !== locale).map(option => socialLocales[option]),
  };
}
