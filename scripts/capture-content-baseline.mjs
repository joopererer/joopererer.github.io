// One-time import from the approved local prototype. The test only needs digests.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const source = process.argv[2];
if (!source) throw new Error('Provide the reviewed V1.2 prototype path');
const bytes = await readFile(source);
const prototypeGitBlob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
if (prototypeGitBlob !== '957bbd7afa3c5bb488f39464e3e6461e4941366e') throw new Error('Expected the approved V1.2 prototype');
const html = bytes.toString('utf8');
const data = JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const sha = value => createHash('sha256').update(value).digest('hex');
const baseline = {
  prototypeGitBlob,
  projects: Object.fromEntries(data.projects.map(p => [p.id, {
    sha256: sha(JSON.stringify([p.name, p.category, p.status, p.tech, p.links.map(l => [l.label, l.url]), p.short, p.overview, p.features])),
    features: p.features.length,
  }])),
  resumes: Object.fromEntries(['EN', 'FR', 'ZH'].map(locale => [locale.toLowerCase(), sha(JSON.stringify(
    ['head', 'main', 'aside'].map(field => data.resumes[locale][field]),
  ))])),
  pdfs: Object.fromEntries(Object.values(data.resumes).filter(p => p.pdf).map(p => [p.file, sha(Buffer.from(p.pdf, 'base64'))])),
};
process.stdout.write(JSON.stringify(baseline, null, 2) + '\n');
