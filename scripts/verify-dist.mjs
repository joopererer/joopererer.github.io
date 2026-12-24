import { verifyDist } from './artifact.mjs';
import { root, selectedDist, productionFlag } from './paths.mjs';

const count = await verifyDist(root, selectedDist, { production: productionFlag });
console.log('Verified ' + count + ' allowed artifact files, including all protected bytes.');
