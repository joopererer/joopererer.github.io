import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { artifactFiles, verifyDist } from './artifact.mjs';
import { root, selectedDist, productionFlag } from './paths.mjs';

const routes = new Map(artifactFiles.map(file => ['/' + file, file]));
for (const file of artifactFiles) {
  if (file.endsWith('index.html')) routes.set('/' + file.slice(0, -'index.html'.length), file);
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};

export function createPreview(output) {
  return createServer(async (request, response) => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      const [path, query] = (request.url ?? '/').split(/\?(.*)/s);
      if (!routes.has(path) && routes.has(path + '/')) {
        response.writeHead(301, { Location: path + '/' + (query ? '?' + query : '') }).end();
        return;
      }
      const match = routes.get(path);
      const file = match ?? '404.html';
      const body = await readFile(join(output, file));
      response.writeHead(match ? 200 : 404, {
        'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
        'Content-Length': body.byteLength,
      }).end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(500).end();
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await verifyDist(root, selectedDist, { production: productionFlag });
  const port = Number(process.env.PORT ?? '4321');
  const server = createPreview(selectedDist);
  server.listen(port, '127.0.0.1', () => console.log('Portfolio preview: http://127.0.0.1:' + server.address().port + '/'));
}
