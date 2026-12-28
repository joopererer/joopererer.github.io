import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { artifactFiles, verifyDist } from './artifact.mjs';
import { productionDist, root } from './paths.mjs';
import { sitePages } from '../src/i18n/static-paths.ts';
import { isPrivacyPage } from '../src/i18n/routes.ts';

const [analytics, output, ...extra] = process.argv.slice(2);
if (!['false', 'true'].includes(analytics) || !output || extra.length) {
  throw new Error('Usage: node scripts/prepare-pages-release.mjs <false|true> <manifest-path>');
}
await verifyDist(root, productionDist, { production: true });

const analyticsPages = new Map(sitePages.map(({ path, page }) => [
  path.slice(1) + 'index.html', analytics === 'true' || isPrivacyPage(page) ? analytics : undefined,
]));
const files = {};
for (const name of [...artifactFiles].sort()) {
  const body = await readFile(join(productionDist, name));
  if (name.endsWith('.html')) {
    const html = body.toString('utf8');
    const modes = [...html.matchAll(/\bdata-analytics-enabled="([^"]*)"/g)].map(([, mode]) => mode);
    const expected = analyticsPages.get(name);
    if (modes.length !== (expected === undefined ? 0 : 1) || modes[0] !== expected ||
        html.includes('https://cloud.umami.is/script.js')) {
      throw new Error('Unexpected analytics configuration in ' + name);
    }
  }
  files[name] = { bytes: body.byteLength, sha256: createHash('sha256').update(body).digest('hex') };
}
await writeFile(output, JSON.stringify(files, null, 2) + '\n', { flag: 'wx' });
console.log('Verified analytics=' + analytics + ' and wrote ' + Object.keys(files).length + ' production fingerprints');
