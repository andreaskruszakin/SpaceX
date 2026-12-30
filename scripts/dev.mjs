// A static server for dist/, the examples and the built site. No dependencies, no reload: rebuild and refresh.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, readExample } from './examples.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
/** The addresses that moved, as the host has them. It writes a part as `:name`, or as `:name(this|that)`. */
const MOVED = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')).redirects.map(({ source, destination }) => [new RegExp(`^${source.replace(/:(\w+)(\([^)]+\))?/g, (_, name, some) => `(?<${name}>${some ?? '[^/]+'})`)}?$`), destination]);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown', '.txt': 'text/plain', '.mp4': 'video/mp4', '.gif': 'image/gif', '.ico': 'image/x-icon' };

export const serve = (port = 0) =>
  new Promise((done) => {
    const server = createServer((request, response) => {
      let path;
      try {
        path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
      } catch {
        response.writeHead(400, { 'content-type': 'text/plain' }).end('Not an address');
        return;
      }
      const [moved, to] = MOVED.map(([from, where]) => [path.match(from), where]).find(([match]) => match) ?? [];
      if (moved) {
        response.writeHead(308, { location: to.replace(/:(\w+)/g, (_, name) => moved.groups[name]) }).end();
        return;
      }
      const example = path.match(/^\/examples\/([\w-]+)\/?$/)?.[1];
      if (example && existsSync(join(root, 'examples', `${example}.html`))) {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(page(readExample(example)));
        return;
      }
      // The site is served from its built folder. It holds a copy of the package too, so /dist asks the fresh one first.
      const folders = path.startsWith('/dist/') ? [root] : [join(root, 'site/out'), root];
      for (const folder of folders) {
        for (const file of [path, `${path}.html`, join(path, 'index.html')].map((part) => join(folder, part))) {
          if (!file.startsWith(folder) || !existsSync(file) || !statSync(file).isFile()) continue;
          response.writeHead(200, { 'content-type': `${TYPES[extname(file)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-cache' });
          // A build can take the file away between the look and the read.
          createReadStream(file).on('error', () => response.destroy()).pipe(response);
          return;
        }
      }
      const missing = join(root, 'site/out/404.html');
      const page404 = existsSync(missing) && request.headers.accept?.includes('text/html');
      response.writeHead(404, { 'content-type': `text/${page404 ? 'html' : 'plain'}; charset=utf-8` }).end(page404 ? readFileSync(missing) : 'Not found');
    });
    server.listen(port, '127.0.0.1', () => done({ port: server.address().port, close: () => server.close() }));
  });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { port } = await serve(Number(process.env.PORT ?? 4177));
  console.log(`http://127.0.0.1:${port}`);
}
