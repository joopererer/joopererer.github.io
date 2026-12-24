import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const dist = join(root, 'dist');
export const productionDist = join(root, 'dist-production');
export const productionFlag = process.argv.includes('--production');
export const selectedDist = productionFlag ? productionDist : dist;
