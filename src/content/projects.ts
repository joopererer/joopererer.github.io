import english from './project-copy.en.json' with { type: 'json' };
import french from './project-copy.fr.json' with { type: 'json' };
import chinese from './project-copy.zh.json' with { type: 'json' };
import facts from './project-facts.json' with { type: 'json' };
import media from './media.json' with { type: 'json' };
import labels from './media-copy.json' with { type: 'json' };
import resources from './public-assets.json' with { type: 'json' };
import { validateAsset, validateCatalog, validateProjectContent, type ProjectContent, type ProjectFacts, type MediaAsset } from './model.ts';

type CatalogItem = ProjectFacts & { symbol: string; bg: string; fg: string };
type Choice = { key: string; caption: string };
type Selection = {
  cover: Choice | null; shots: Choice[]; icon?: Choice; phone?: Choice; video?: Choice;
  style: string; bg?: string; gallery?: string; heading?: string; note?: string;
};
const selections: Record<string, Selection> = media;
const captions: Record<string, { fr: string; zh: string }> = labels.captions;
const notes: Record<string, { fr: string; zh: string }> = labels.notes;
const assets = resources.images as Record<string, Omit<MediaAsset, 'alt' | 'title'>>;

export const catalog = facts as CatalogItem[];
validateCatalog(catalog);

function asset(item: Choice): MediaAsset {
  const resource = assets[item.key];
  const translation = captions[item.caption];
  if (!resource || !translation) throw new Error('Missing media or caption: ' + item.key);
  const caption = { en: item.caption, ...translation };
  return { ...resource, alt: caption, title: caption };
}

export const projects = catalog.map(project => {
  const selected = selections[project.slug];
  if (!selected) throw new Error('Missing V1.2 media selection: ' + project.slug);
  const { cover, icon, phone, video, shots, note } = selected;
  const slug = project.slug as keyof typeof english;
  const copy = { en: english[slug], fr: french[slug], zh: chinese[slug] };
  const translations = notes[project.slug];
  if (note && !translations) throw new Error('Missing translated media note: ' + project.slug);
  const content: ProjectContent = { copy, media: {
    cover: cover ? asset(cover) : undefined, icon: icon ? asset(icon) : undefined,
    video: video ? asset(video) : undefined, gallery: shots.map(asset),
    note: note ? { en: note, ...translations } : undefined,
  }};
  validateProjectContent(content);
  const phoneAsset = phone ? asset(phone) : undefined;
  if (phoneAsset) validateAsset(phoneAsset, 'image');
  return { ...project, ...content, visual: { style: selected.style, bg: selected.bg ?? project.bg,
    gallery: selected.gallery, heading: Boolean(selected.heading), phone: phoneAsset } };
});

export type Project = typeof projects[number];
export const projectBySlug = new Map(projects.map(project => [project.slug, project]));
export const featured = projects.filter(project => project.featuredOrder !== undefined)
  .sort((a, b) => a.featuredOrder! - b.featuredOrder!);
export const sampleProject = projects[0];
export const sampleContent = sampleProject;
