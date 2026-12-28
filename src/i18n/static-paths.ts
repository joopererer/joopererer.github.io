import { projects } from '../content/projects.ts';
import { locales, pageLocales, prefixedLocales, routeFor, type Page } from './routes.ts';

export const localizedPaths = () => prefixedLocales.map(locale => ({ params: { locale }, props: { locale } }));
export const projectPaths = () => projects.map(project => ({ params: { slug: project.slug } }));
export const localizedProjectPaths = () => localizedPaths().flatMap(({ params, props }) =>
  projectPaths().map(path => ({ params: { ...params, ...path.params }, props })),
);

const pages: Page[] = [
  { kind: 'home' }, { kind: 'projects' }, { kind: 'resume' }, { kind: 'privacy' },
  { kind: 'unisearch-hub' }, { kind: 'unisearch-android' },
  { kind: 'unisearch-extension' }, { kind: 'unisearch-support' },
  { kind: 'unisearch-privacy-extension' },
  ...projects.map(project => ({ kind: 'project' as const, slug: project.slug })),
];
export const sitePages = locales.flatMap(locale => pages
  .filter(page => pageLocales(page).includes(locale))
  .map(page => ({ locale, page, path: routeFor(locale, page) })));
