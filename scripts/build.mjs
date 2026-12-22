import { build } from 'astro';
import { lstat, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { copyLegacy, verifyDist, verifyLegacySource, verifyPublicSource } from './artifact.mjs';
import { root, selectedDist as dist, productionFlag } from './paths.mjs';
import { crawlFiles } from './crawl-files.mjs';



await verifyLegacySource(root);
await verifyPublicSource(root);
const workspace = await mkdtemp(join(root, '.w3a-build-'));
const candidate = join(workspace, 'site');
const backup = join(workspace, 'previous-dist');
let preserveBackup = false;
try {
  await build({
    root,
    outDir: candidate,
    vite: { define: { 'import.meta.env.PORTFOLIO_PRODUCTION': JSON.stringify(String(productionFlag)) } },
  });
  await copyLegacy(root, candidate);
  for (const [file, text] of Object.entries(crawlFiles(productionFlag))) {
    await writeFile(join(candidate, file), text, { flag: 'wx' });
  }
  const count = await verifyDist(root, candidate, { production: productionFlag });
  let hadDist = false;
  try {
    const previous = await lstat(dist);
    if (!previous.isDirectory()) throw new Error('Refusing to replace non-directory dist');
    await rename(dist, backup);
    hadDist = true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  try {
    await rename(candidate, dist);
  } catch (error) {
    if (hadDist) {
      preserveBackup = true;
      await rename(backup, dist);
      preserveBackup = false;
    }
    throw error;
  }
  console.log('Prepared ' + basename(dist) + ' with ' + count + ' verified files.');
} finally {
  if (!preserveBackup && resolve(dirname(workspace)) === resolve(root) && basename(workspace).startsWith('.w3a-build-')) {
    await rm(workspace, { recursive: true, force: true });
  }
}
