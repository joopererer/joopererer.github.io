import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { copyFile, lstat, mkdir, readdir, readFile } from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import legacyBaseline from './legacy-baseline.json' with { type: 'json' };
import publicAssets from '../src/content/public-assets.json' with { type: 'json' };
import { sitePages } from '../src/i18n/static-paths.ts';
import { crawlFiles } from './crawl-files.mjs';

const legacyRoots = ['easysave', '.well-known', 'CNAME', '.nojekyll'];
export const legacyFiles = Object.keys(legacyBaseline);
export const pageFiles = [...sitePages.map(({ path }) => path.slice(1) + 'index.html'), '404.html'];
const approvedEntries = [...Object.values(publicAssets.images), ...Object.values(publicAssets.pdfs)];
export const approvedFiles = approvedEntries.map(entry => entry.path.slice(1));
const staticFiles = [
  'portfolio/preferences.js', 'portfolio/interface.js', 'portfolio/analytics.js',
  'portfolio/tokens.css', 'portfolio/portfolio.css',
];
export const publicFiles = [...approvedFiles, ...staticFiles];
export const artifactFiles = [...pageFiles, ...legacyFiles, ...publicFiles, ...Object.keys(crawlFiles(false))];

if (new Set(artifactFiles.map(name => name.toLowerCase())).size !== artifactFiles.length ||
    approvedFiles.some(name => name !== 'images/site/portfolio-share.png' && (!/^(?:images\/projects\/|media\/projects\/|resumes\/)[\w/.-]+$/.test(name) ||
      name.split('/').some(part => part === '.' || part === '..' || !part)))) {
  throw new Error('Public asset manifest contains a duplicate or unsafe destination');
}

function directoriesFor(files) {
  const directories = new Set();
  for (const file of files) {
    for (let parent = posix.dirname(file); parent !== '.'; parent = posix.dirname(parent)) directories.add(parent);
  }
  return directories;
}

async function assertTree(base, expectedFiles, scopes) {
  const allowed = new Set(expectedFiles);
  const directories = directoriesFor(expectedFiles);
  async function visit(relative) {
    const entry = await lstat(join(base, relative));
    if (entry.isDirectory() && directories.has(relative)) {
      for (const name of await readdir(join(base, relative))) await visit(relative + '/' + name);
    } else if (entry.isFile() && allowed.delete(relative)) {
      return;
    } else {
      throw new Error('Unexpected artifact or non-regular path: ' + relative);
    }
  }
  for (const name of scopes ?? await readdir(base)) await visit(name);
  if (allowed.size) throw new Error('Missing files: ' + [...allowed].join(', '));
}

async function requireDirectory(path) {
  const stat = await lstat(path);
  if (!stat.isDirectory()) throw new Error('Expected real directory: ' + path);
}

async function fingerprint(file) {
  const data = await readFile(file);
  return { bytes: data.byteLength, sha256: createHash('sha256').update(data).digest('hex') };
}

async function verifyMediaBytes(base) {
  for (const [index, entry] of approvedEntries.entries()) {
    const actual = await fingerprint(join(base, approvedFiles[index]));
    if (actual.bytes !== entry.bytes || actual.sha256 !== entry.sha256) {
      throw new Error('Approved asset differs from the import manifest: ' + entry.path);
    }
  }
}

export async function verifyPublicSource(base) {
  const publicDir = join(base, 'public');
  await requireDirectory(publicDir);
  await assertTree(publicDir, publicFiles);
  await verifyMediaBytes(publicDir);
}

async function verifyLegacyBytes(base) {
  for (const [file, expected] of Object.entries(legacyBaseline)) {
    const actual = await fingerprint(join(base, file));
    if (actual.bytes !== expected.bytes || actual.sha256 !== expected.sha256) {
      throw new Error('Protected file differs from baseline: ' + file);
    }
  }
}

export async function verifyLegacySource(base) {
  await requireDirectory(base);
  await assertTree(base, legacyFiles, legacyRoots);
  const oldHome = join(base, 'index.html');
  if (!(await lstat(oldHome)).isFile() ||
      (await fingerprint(oldHome)).sha256 !== '2a0d5cc29367c1d5c4b5c02b71442633c8ca8a89ca3779d0d357f543bd74ce9f') {
    throw new Error('Protected original homepage differs from baseline');
  }
  await verifyLegacyBytes(base);
}

export async function copyLegacy(base, output) {
  await verifyLegacySource(base);
  await requireDirectory(output);
  for (const name of legacyRoots) {
    try {
      await lstat(join(output, name));
      throw new Error('Protected route collision: ' + name);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  for (const relative of legacyFiles) {
    const target = join(output, relative);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(base, relative), target, constants.COPYFILE_EXCL);
  }
  await verifyLegacyBytes(output);
}

export async function verifyDist(base, output, { production = false } = {}) {
  await verifyLegacySource(base);
  await requireDirectory(output);
  await assertTree(output, artifactFiles);
  await verifyPublicSource(base);
  await verifyMediaBytes(output);
  for (const [file, expected] of Object.entries(crawlFiles(production))) {
    if (await readFile(join(output, file), 'utf8') !== expected) {
      throw new Error('Invalid crawl artifact: ' + file);
    }
  }
  for (const name of staticFiles) {
    const source = await fingerprint(join(base, 'public', name));
    const built = await fingerprint(join(output, name));
    if (built.sha256 !== source.sha256 || built.bytes !== source.bytes) throw new Error('Static source differs: ' + name);
  }
  await verifyLegacyBytes(output);
  for (const file of pageFiles) {
    const content = await readFile(join(output, file), 'utf8');
    const noindex = /<meta\b[^>]*\bcontent=["'][^"']*\bnoindex\b[^"']*["'][^>]*>/i.test(content);
    if (noindex === production ||
        /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/.test(content) ||
        /(?:href|src)=["'](?:tel:|file:\/\/\/|mailto:(?!joopererer@gmail\.com["']))/i.test(content) ||
        /data:[^"'\s>]*;base64,|Portfolio_W2B_Assets\.zip|(?:src|href)=["']\/docs\/portfolio\//i.test(content)) {
      throw new Error('Unapproved embedded content or wrong index mode: ' + file);
    }
  }
  return artifactFiles.length;
}
