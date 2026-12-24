// Serves build/ the way Netlify does: redirects first, then page.html for /page, then 404.html.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../build');
const port = Number(process.env.PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const redirects = new Map(fs.readFileSync(path.join(out, '_redirects'), 'utf8').trim().split('\n').map((l) => l.split(' ')).map(([a, b]) => [a, b]));

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (redirects.has(url)) { res.writeHead(301, { Location: redirects.get(url) }); res.end(); return; }
  const base = path.join(out, path.normalize(url));
  const file = [base, `${base.replace(/\/$/, '')}.html`, path.join(base, 'index.html')].find((f) => f.startsWith(out) && fs.existsSync(f) && fs.statSync(f).isFile());
  const send = file || path.join(out, '404.html');
  res.writeHead(file ? 200 : 404, { 'Content-Type': types[path.extname(send)] || 'application/octet-stream' });
  fs.createReadStream(send).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
