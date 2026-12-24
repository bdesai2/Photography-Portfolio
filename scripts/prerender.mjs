// Runs after `vite build`. Writes a finished HTML file for every page, so photos
// and text show before any JavaScript runs and search engines can read them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'build');
const { pages, render, redirects, sitemap } = await import(pathToFileURL(path.join(root, '.ssr/entry-server.js')));

const template = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const font = fs.readdirSync(path.join(out, 'assets')).find((f) => /^archivo-latin-wdth-normal.*\.woff2$/.test(f));
const preload = font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />\n    ` : '';

function write(file, url) {
  const { html, head } = render(url);
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  // Functions, so a "$" in a caption or price isn't read as a replacement pattern.
  fs.writeFileSync(target, template.replace('<!--head-->', () => preload + head).replace('<!--app-->', () => html));
}

for (const url of pages) write(url === '/' ? 'index.html' : `${url.slice(1)}.html`, url);
write('404.html', '/404');

fs.writeFileSync(path.join(out, '_redirects'), redirects.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n');
fs.writeFileSync(path.join(out, 'sitemap.xml'), sitemap(new Date().toISOString().slice(0, 10)));
fs.rmSync(path.join(out, '.vite'), { recursive: true, force: true });
fs.rmSync(path.join(root, '.ssr'), { recursive: true, force: true });
console.log(`Wrote ${pages.length + 1} pages and ${redirects.length} redirects`);
