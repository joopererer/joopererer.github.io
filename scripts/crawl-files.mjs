import { sitePages } from '../src/i18n/static-paths.ts';
import { alternateUrls, siteOrigin } from '../src/i18n/seo.ts';

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...sitePages.map(({ path, page }) => [
    '  <url>',
    '    <loc>' + siteOrigin + path + '</loc>',
    ...alternateUrls(page).map(({ lang, href }) =>
      '    <xhtml:link rel="alternate" hreflang="' + lang + '" href="' + href + '" />'),
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n');

export function crawlFiles(production) {
  return {
    'sitemap.xml': sitemap,
    'robots.txt': 'User-agent: *\nDisallow:\n' + (production ? 'Sitemap: ' + siteOrigin + '/sitemap.xml\n' : ''),
  };
}
