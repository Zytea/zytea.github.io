/* A small web server for the preview. It answers the way GitHub Pages does, only on this computer, and tells the
   browser when something has changed. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const TYPES = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  xml: 'application/xml',
  txt: 'text/plain',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  avif: 'image/avif',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  woff2: 'font/woff2',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mp3: 'audio/mpeg',
  pdf: 'application/pdf'
};
// A page listens only while somebody can see it: a browser opens six lines to one address and no more, so pages that
// keep theirs would block the seventh
const LISTEN = `<script>{ let line, seen; const listen = () => { line?.close(); line = null; if (document.hidden) return; line = new EventSource('/__changes'); line.onmessage = e => { if (seen && seen !== e.data) location.reload(); seen = e.data; }; };
addEventListener('pageshow', listen); addEventListener('visibilitychange', listen); addEventListener('pagehide', () => line?.close()); }</script></body>`;

export function serve(root, port) {
  const watching = new Set();
  let version = Date.now();
  root = path.resolve(root);
  const server = http.createServer((ask, answer) => {
    if (ask.url === '/__changes') {
      answer.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      answer.write(`data: ${version}\n\n`);
      watching.add(answer);
      ask.on('close', () => watching.delete(answer));
      return;
    }
    let where, code = 200;
    try { where = decodeURIComponent(new URL(ask.url, 'http://x').pathname); } catch { where = '/'; }
    let file = path.join(root, where);
    if (!file.startsWith(root)) { answer.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!where.endsWith('/')) { answer.writeHead(301, { location: where + '/' }).end(); return; }
      file = path.join(file, 'index.html');
    }
    if (!fs.existsSync(file)) {
      code = 404;
      file = path.join(root, '404.html');
      if (!fs.existsSync(file)) { answer.writeHead(404).end('not built yet'); return; }
    }
    const kind = path.extname(file).slice(1), text = /^(text|application\/(json|xml))/.test(TYPES[kind] || '');
    let body = fs.readFileSync(file);
    if (kind === 'html') body = Buffer.from(body.toString().replace('</body>', LISTEN));
    answer.writeHead(code, {
      'content-type': (TYPES[kind] || 'application/octet-stream') + (text ? '; charset=utf-8' : ''),
      'content-length': body.length,
      'cache-control': 'no-cache'
    });
    answer.end(ask.method === 'HEAD' ? undefined : body);
  });
  return new Promise((ok, no) => {
    server.on('error', e => e.code === 'EADDRINUSE' ? server.listen(++port, '127.0.0.1') : no(e));
    server.listen(port, '127.0.0.1', () => ok({
      address: `http://localhost:${server.address().port}/`,
      changed() {
        version = Date.now();
        for (const w of watching) w.write(`data: ${version}\n\n`);
      }
    }));
  });
}
