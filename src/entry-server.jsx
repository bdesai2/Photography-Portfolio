// Used only by scripts/prerender.mjs to turn each page into HTML.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { albums, parks, PARKS_PATH, redirects, series } from './lib/catalog';
import { sized } from './lib/cloudinary';
import { headTags, metaFor } from './lib/meta';
import { SITE_URL } from './data/site';

const sets = [...albums, ...parks, ...series];

export const pages = [
  '/', '/albums', '/photos', PARKS_PATH, '/book', '/about', '/admin',
  ...sets.flatMap((set) => [set.path, ...set.photos.map((p) => `${set.path}/${p.id}`)]),
];

export const render = (path) => ({
  html: renderToString(<React.StrictMode><StaticRouter location={path}><App /></StaticRouter></React.StrictMode>),
  head: headTags(metaFor(path)),
});

export { redirects };

export function sitemap(date) {
  const xml = (s) => s.replace(/&/g, '&amp;');
  const url = (path, images = []) => `  <url><loc>${SITE_URL}${path}</loc><lastmod>${date}</lastmod>${images.map((i) => `<image:image><image:loc>${xml(sized(i.url, 1280))}</image:loc></image:image>`).join('')}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[url('/'), url('/albums'), url('/photos'), url(PARKS_PATH), url('/book'), url('/about'), ...sets.map((s) => url(s.path, s.series ? [] : s.photos))].join('\n')}
</urlset>
`;
}
