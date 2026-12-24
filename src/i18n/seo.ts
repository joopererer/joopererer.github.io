import { htmlLanguage, locales, routeFor, type Locale, type Page } from './routes.ts';
import { projectBySlug } from '../content/projects.ts';
import assets from '../content/public-assets.json' with { type: 'json' };
import { messages } from './messages.ts';
import { translate } from './site-copy.ts';
import { privacyCopy } from './privacy-copy.ts';

export const siteOrigin = 'https://joopererer.com';
const socialLocales = { en: 'en_US', fr: 'fr_FR', zh: 'zh_CN' } as const;

export const publicUrl = (locale: Locale, page: Page) => siteOrigin + routeFor(locale, page);

export function alternateUrls(page: Page) {
  return [
    ...locales.map(locale => ({ lang: htmlLanguage[locale], href: publicUrl(locale, page) })),
    { lang: 'x-default', href: publicUrl('en', page) },
  ];
}

export function pageMetadata(locale: Locale, page: Page) {
  const ui = translate(locale);
  const project = page.kind === 'project' ? projectBySlug.get(page.slug) : undefined;
  const title = project
    ? project.name + ' · ' + messages[locale].projects
    : page.kind === 'home' ? ui.lead.replace(/。$/, '').replace(/\.$/, '')
    : page.kind === 'privacy' ? privacyCopy[locale].title
    : messages[locale][page.kind as 'projects' | 'resume'];
  const description = project ? project.copy[locale].summary
    : page.kind === 'home' ? ui.intro : page.kind === 'projects' ? ui.catalogDesc
    : page.kind === 'privacy' ? privacyCopy[locale].intro : ui.resumeDesc;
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
    socialAlternates: locales.filter(option => option !== locale).map(option => socialLocales[option]),
  };
}
