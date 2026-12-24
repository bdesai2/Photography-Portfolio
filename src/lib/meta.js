// One place decides every page's title, description, share image and structured
// data. The build writes them into the HTML; the browser updates them on navigation.
import { albums, allPhotos, findPhoto, hero, parks, PARKS_PATH, series } from './catalog';
import { sized, socialImage } from './cloudinary';
import { EMAIL, FAQ, GURUSHOTS, INSTAGRAM, PACKAGES, PHOTOGRAPHER, PORTRAIT_URL, SITE_NAME, SITE_URL } from '../data/site';
import parksMap from '../data/parks-map.json';

const abs = (path) => `${SITE_URL}${path === '/' ? '/' : path}`;
const person = { '@type': 'Person', '@id': `${SITE_URL}/#bhargav`, name: PHOTOGRAPHER, url: `${SITE_URL}/about`, image: sized(PORTRAIT_URL, 800), jobTitle: 'Photographer', sameAs: [INSTAGRAM, GURUSHOTS] };

const business = {
  '@type': 'ProfessionalService', '@id': `${SITE_URL}/#business`, name: SITE_NAME, url: SITE_URL, email: EMAIL,
  image: socialImage(hero.url),
  description: 'Portrait, family and event photography in Wylie, Texas and the Dallas-Fort Worth area.',
  address: { '@type': 'PostalAddress', addressLocality: 'Wylie', addressRegion: 'TX', addressCountry: 'US' },
  areaServed: ['Wylie', 'Dallas', 'Plano', 'Murphy', 'Garland'].map((name) => ({ '@type': 'City', name: `${name}, TX` })),
  founder: { '@id': person['@id'] },
};

const crumbs = (...items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

const imageObject = (photo, path) => ({
  '@type': 'ImageObject', contentUrl: sized(photo.url, 1280), url: abs(path), name: photo.title || photo.alt,
  description: photo.alt, creator: { '@type': 'Person', name: PHOTOGRAPHER }, creditText: PHOTOGRAPHER,
  copyrightNotice: PHOTOGRAPHER, acquireLicensePage: abs('/about'),
});

const clip = (text, max) => (text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}…`);

export function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = (title, description, image, graph = []) => ({ path, title, description, image: socialImage(image), canonical: abs(path), graph });

  if (path === '/') {
    return page(`${PHOTOGRAPHER}, photographer in Wylie, Texas`,
      'Wildlife, national parks and portraits by Bhargav Desai. Book a portrait, family or event session in Wylie, Dallas and Plano.',
      hero.url, [business, person, { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL }]);
  }
  if (path === '/albums') {
    return page(`Collections | ${SITE_NAME}`, `${albums.length} collections by ${PHOTOGRAPHER}: ${albums.map((a) => a.title.toLowerCase()).join(', ')}.`, albums[0].cover.url, [crumbs(['Collections', path])]);
  }
  if (path === '/photos') {
    return page(`All ${allPhotos.length} photos, by color | ${SITE_NAME}`, `Every photo by ${PHOTOGRAPHER} on one page, sorted by color. Filter by animals, water, roads, night and more.`, series[0].cover.url, [crumbs(['All photos', path])]);
  }
  if (path === PARKS_PATH) {
    return page(`US National Parks, ${parks.length} of ${parksMap.total} | ${SITE_NAME}`, `${PHOTOGRAPHER} is photographing all ${parksMap.total} US national parks. See the ${parks.length} so far, with notes for photographers.`,
      parks.find((p) => p.slug === 'bryce-canyon')?.cover.url || parks[0].cover.url, [crumbs(['US National Parks', path])]);
  }
  if (path === '/book') {
    return page(`Book a session from $${Math.min(...PACKAGES.map((p) => p.price))} | ${SITE_NAME}`, 'Portrait, family and event photography in Wylie, Texas and across Dallas-Fort Worth. See prices and book a consultation.', (albums.find((a) => a.book === 'portrait') || albums[0]).hang[0].url, [
      { ...business, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Sessions', itemListElement: PACKAGES.map((p) => ({ '@type': 'Offer', name: p.name, description: p.includes.join('. '), priceSpecification: { '@type': 'PriceSpecification', minPrice: p.price, priceCurrency: 'USD' } })) } },
      { '@type': 'FAQPage', mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ]);
  }
  if (path === '/about') {
    return page(`About and contact | ${SITE_NAME}`, `${PHOTOGRAPHER} photographs wildlife, national parks and people from Wylie, Texas. Get in touch about a session or a photo.`, PORTRAIT_URL, [{ '@type': 'AboutPage', mainEntity: person }]);
  }
  if (path === '/admin') return { ...page('Photo admin', '', hero.url), noindex: true };

  const run = series.find((s) => path === s.path || path.startsWith(`${s.path}/`));
  if (run) {
    if (path === run.path) {
      return page(`${run.title} | ${SITE_NAME}`, `${run.intro} A series by ${PHOTOGRAPHER}.`, run.cover.url, [
        crumbs(['Collections', '/albums'], [run.title, run.path]),
        { '@type': 'ImageGallery', name: run.title, url: abs(path), image: run.photos.map((p) => imageObject(p, p.path)) },
      ]);
    }
    // The same photo has a page in its collection or park. Search engines are sent there.
    const photo = run.photos.find((p) => `${run.path}/${p.id}` === path);
    if (photo) return { ...metaFor(photo.path), path };
  }

  const set = [...albums, ...parks].find((s) => path === s.path || path.startsWith(`${s.path}/`));
  if (set) {
    const trail = [set.park ? ['US National Parks', PARKS_PATH] : ['Collections', '/albums'], [set.title, set.path]];
    if (path === set.path) {
      const description = set.park
        ? `${set.photos.length} photos of ${set.title}, ${set.state}, by ${PHOTOGRAPHER}, with notes on trails, timing and light.`
        : `${set.photos.length} ${set.title.toLowerCase()} photos by ${PHOTOGRAPHER}, a photographer in Wylie, Texas.`;
      return page(`${set.title} | ${SITE_NAME}`, description, set.cover.url, [
        crumbs(...trail),
        { '@type': 'ImageGallery', name: set.title, url: abs(path), image: set.photos.map((p) => imageObject(p, `${set.path}/${p.id}`)) },
      ]);
    }
    const found = findPhoto(path.slice(set.path.length + 1));
    if (found && found.set === set) {
      const { photo } = found;
      const n = set.photos.indexOf(photo) + 1;
      const name = photo.title || `${set.title}, photo ${n}`;
      return page(`${name} | ${SITE_NAME}`, clip([photo.description, photo.alt].filter(Boolean).join(' '), 155), photo.url, [crumbs(...trail, [name, path]), imageObject(photo, path)]);
    }
  }
  return { ...page(`Page not found | ${SITE_NAME}`, '', hero.url), noindex: true, missing: true };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function headTags(meta) {
  const tags = [`<title>${esc(meta.title)}</title>`];
  const add = (attr, key, value) => value && tags.push(`<meta ${attr}="${key}" content="${esc(value)}" />`);
  add('name', 'description', meta.description);
  add('name', 'theme-color', '#F3F4F2');
  if (meta.noindex) add('name', 'robots', 'noindex');
  else {
    tags.push(`<link rel="canonical" href="${esc(meta.canonical)}" />`);
    add('property', 'og:type', 'website');
    add('property', 'og:site_name', SITE_NAME);
    add('property', 'og:title', meta.title);
    add('property', 'og:description', meta.description);
    add('property', 'og:url', meta.canonical);
    add('property', 'og:image', meta.image);
    add('property', 'og:image:width', '1200');
    add('property', 'og:image:height', '630');
    add('name', 'twitter:card', 'summary_large_image');
    if (meta.graph.length) {
      const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': meta.graph }).replace(/</g, '\\u003c');
      tags.push(`<script type="application/ld+json">${json}</script>`);
    }
  }
  return tags.join('\n    ');
}

// After the first page load only the parts a visitor or a share sheet can see change.
export function applyMeta(meta) {
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
}
