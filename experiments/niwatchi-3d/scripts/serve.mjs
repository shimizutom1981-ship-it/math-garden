import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { extname, resolve, sep } from 'node:path';

export const root = fileURLToPath(new URL('../', import.meta.url));
const types = {
  '.html': 'text/html;charset=utf-8',
  '.css': 'text/css',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.md': 'text/plain;charset=utf-8',
};

export function serve(port = 0, host = '127.0.0.1') {
  const server = http.createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
      if (
        !file.startsWith(root) ||
        file.split(sep).some((p) => p.startsWith('.')) ||
        !types[extname(file)] ||
        !['GET', 'HEAD'].includes(req.method)
      )
        throw Error('Invalid request');
      if (!(await realpath(file)).startsWith(root)) throw Error('Outside experiment');
      const info = await stat(file);
      if (!info.isFile()) throw Error('File expected');
      const headers = {
        'Content-Type': types[extname(file)],
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Accept-Ranges': 'bytes',
      };
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
      const start = range ? Number(range[1]) : 0;
      const end = range?.[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
      if (start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + info.size }).end();
        return;
      }
      if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
      res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') res.end();
      else {
        const stream = createReadStream(file, { start, end });
        stream.on('error', () => res.destroy());
        res.on('close', () => stream.destroy());
        stream.pipe(res);
      }
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((ok, fail) => server.once('error', fail).listen(port, host, () => ok(server)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: { port: { type: 'string' }, host: { type: 'string' } } });
  const server = await serve(
    Number(values.port || process.env.PORT || 3000),
    values.host || process.env.HOST || '127.0.0.1'
  );
  console.log('Niwatchi at http://' + server.address().address + ':' + server.address().port);
}
