import { locales, validSlug, type Locale } from '../i18n/routes.ts';

export const categories = ['Mobile', 'Desktop', 'Web', 'Extensions', 'Libraries'] as const;
export const statuses = ['Released', 'MVP', 'In development', 'Open source'] as const;
export const featuredSlugs = ['unisearch', 'openpick', 'shredly', 'easysave', 'chunkreader', 'online-album-plugin'] as const;

export type Localized<T> = Readonly<Record<Locale, T>>;
export interface ProjectFacts {
  slug: string;
  name: string;
  category: typeof categories[number];
  status: typeof statuses[number];
  featuredOrder?: number;
  technologies: readonly string[];
  links: readonly { labelKey: string; url: string }[];
}
export interface MediaAsset {
  path: string;
  kind: 'image' | 'video';
  width: number;
  height: number;
  alt: Localized<string>;
  title: Localized<string>;
  source: string;
  version: string;
  preview?: { path: string; width: number };
}
export interface ProjectContent {
  copy: Localized<{ summary: string; overview: string; features: readonly string[] }>;
  media: {
    cover?: MediaAsset;
    coverStyle?: 'banner' | 'window' | 'phone-composite' | 'icon' | 'text';
    icon?: MediaAsset;
    gallery: readonly MediaAsset[];
    video?: MediaAsset;
    note?: Localized<string>;
  };
}
export interface ResumeContent {
  copy: Localized<{ heading: string; summary: string }>;
  experience: readonly {
    start: string; end?: string; organization: string;
    copy: Localized<{ role: string; highlights: readonly string[] }>;
  }[];
  downloads: readonly {
    variant: 'en' | 'zh' | 'fr-mobile' | 'fr-systems' | 'fr-web';
    path: `/resumes/${string}.pdf`; pages: number; sha256: string;
  }[];
}

function requireNonEmpty(value: string | undefined, field: string): void {
  if (typeof value !== 'string' || value.trim() === '') throw new Error('Missing ' + field);
}

export function isPublicLink(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) &&
      !/\.(?:local|localhost|test|invalid|example|internal|home|lan)$/i.test(url.hostname);
  } catch {
    return false;
  }
}

export function validateCatalog(projects: readonly ProjectFacts[]): void {
  const slugs = new Set<string>();
  const ordered: string[] = [];
  for (const project of projects) {
    if (!validSlug(project.slug) || slugs.has(project.slug)) throw new Error('Invalid or duplicate slug: ' + project.slug);
    slugs.add(project.slug);
    requireNonEmpty(project.name, 'project name');
    if (!categories.includes(project.category) || !statuses.includes(project.status)) {
      throw new Error('Invalid category or status: ' + project.slug);
    }
    for (const technology of project.technologies) requireNonEmpty(technology, 'technology');
    for (const link of project.links) {
      requireNonEmpty(link.labelKey, 'link label key');
      if (!isPublicLink(link.url)) throw new Error('Invalid public link: ' + project.slug);
    }
    if (project.featuredOrder !== undefined) {
      const order = project.featuredOrder;
      if (!Number.isInteger(order) || order < 1 || order > featuredSlugs.length || ordered[order - 1]) {
        throw new Error('Invalid featured order: ' + project.slug);
      }
      ordered[order - 1] = project.slug;
    }
  }
  if (featuredSlugs.some((slug, index) => ordered[index] !== slug)) throw new Error('Featured order differs from V1.2');
}

export function validateAsset(asset: MediaAsset, kind: MediaAsset['kind']): void {
  const pattern = kind === 'image'
    ? /^\/images\/projects\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:avif|png|webp|jpe?g)$/
    : /^\/media\/projects\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:mp4|webm)$/;
  if (asset.kind !== kind || !pattern.test(asset.path)) throw new Error('Invalid asset path: ' + asset.path);
  if (![asset.width, asset.height].every(n => Number.isSafeInteger(n) && n > 0)) throw new Error('Invalid asset dimensions');
  if (asset.preview && (kind !== 'image' || !pattern.test(asset.preview.path) ||
      !Number.isSafeInteger(asset.preview.width) || asset.preview.width < 1 || asset.preview.width >= asset.width)) {
    throw new Error('Invalid preview image: ' + asset.path);
  }
  requireNonEmpty(asset.source, 'asset source');
  requireNonEmpty(asset.version, 'asset version');
  for (const locale of locales) {
    requireNonEmpty(asset.alt[locale], locale + ' alt');
    requireNonEmpty(asset.title[locale], locale + ' asset title');
  }
}

export function validateProjectContent(content: ProjectContent): void {
  for (const locale of locales) {
    const copy = content.copy[locale];
    requireNonEmpty(copy?.summary, locale + ' summary');
    requireNonEmpty(copy?.overview, locale + ' overview');
    if (!copy?.features.length) throw new Error('Missing ' + locale + ' features');
    for (const feature of copy.features) requireNonEmpty(feature, locale + ' feature');
    if (content.media.note) requireNonEmpty(content.media.note[locale], locale + ' media note');
  }
  const { cover, icon, gallery, video } = content.media;
  for (const image of [cover, icon, ...gallery]) if (image) validateAsset(image, 'image');
  if (video) validateAsset(video, 'video');
}
