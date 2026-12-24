import { projects } from '../content/projects.ts';
import { locales, prefixedLocales, routeFor, type Page } from './routes.ts';

export const localizedPaths = () => prefixedLocales.map(locale => ({ params: { locale }, props: { locale } }));
export const projectPaths = () => projects.map(project => ({ params: { slug: project.slug } }));
export const localizedProjectPaths = () => localizedPaths().flatMap(({ params, props }) =>
  projectPaths().map(path => ({ params: { ...params, ...path.params }, props })),
);

const pages: Page[] = [
  { kind: 'home' }, { kind: 'projects' }, { kind: 'resume' }, { kind: 'privacy' },
  ...projects.map(project => ({ kind: 'project' as const, slug: project.slug })),
];
export const sitePages = locales.flatMap(locale => pages.map(page => ({
  locale, page, path: routeFor(locale, page),
})));
