// Turns images.json into what the pages need. images.json is written by the
// admin page, so anything typed there wins; photo-details.json only fills gaps.
import data from '../data/images.json';
import details from '../data/photo-details.json';
import map from '../data/parks-map.json';
import { PAIRS, SERIES } from '../data/series';
import { DARK_INK, HERO, HERO_CAPTIONS, LIGHT_INK, PARK_COVERS, PARKS_ROOM, PLASTER, ROOMS, STATE_PARKS } from '../data/site';

export const slugify = (text) => String(text)
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const publicId = (url) => url.split('/').pop().replace(/\.\w+$/, '');

export function detailsFor(url) {
  return details[publicId(url)] || {};
}

// How light a colour looks, from 0 to 1 (WCAG relative luminance).
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const painted = (wall) => ({ wall, ink: luminance(wall) > 0.3 ? DARK_INK : LIGHT_INK });

// What you can filter by on the All photos page. New photos have no `topics`,
// so theirs come from the tags the admin page writes.
export const TOPICS = {
  animals: { label: 'Animals', tags: /wildlife|bird|dog|animal/ },
  people: { label: 'People', tags: /portrait|people|musician|hiker/ },
  water: { label: 'Water', tags: /lake|river|waterfall|beach|coast|ocean|canal|harbor/ },
  rock: { label: 'Rock and desert', tags: /canyon|desert|mesa|rock/ },
  snow: { label: 'Snow', tags: /snow|glacier/ },
  roads: { label: 'Roads', tags: /road|highway|traffic/ },
  lowsun: { label: 'Low sun', tags: /golden hour|sunset|sunrise|dusk/ },
  night: { label: 'Night', tags: /night|stars|milky way/ },
  music: { label: 'Music', tags: /concert|orchestra|musician/ },
  food: { label: 'Food', tags: /food|wine/ },
};
const topicsFrom = (tags) => Object.keys(TOPICS).filter((t) => tags.some((tag) => TOPICS[t].tags.test(tag.toLowerCase())));

function toPhoto(image) {
  const key = publicId(image.url);
  const extra = details[key] || {};
  const tags = image.tags?.length ? image.tags : extra.tags || [];
  return {
    key,
    id: slugify(key),
    url: image.url,
    title: image.title || extra.title || '',
    description: image.description || extra.description || '',
    alt: image.alt || extra.alt || image.title || '',
    tags,
    ratio: image.width && image.height ? image.width / image.height : extra.ratio || null,
    color: extra.color || null,
    tone: extra.tone || null,
    wall: extra.wall || null,
    topics: extra.topics || topicsFrom(tags),
    aside: Boolean(extra.aside), // signs, cars and drinks: hung small at the end of a park
    quiz: Boolean(extra.quiz),
    tip: extra.tip || null,
    // Cloudinary puts the upload time in the address. A replaced photo keeps its first one in `added`.
    uploaded: Number(image.added) || Number(image.url.match(/\/v(\d+)\//)?.[1] || 0),
  };
}

function toPhotos(images = []) {
  const seen = new Set();
  return images.filter(({ url }) => !seen.has(url) && seen.add(url)).map(toPhoto);
}

function pickHang(photos, keys) {
  const chosen = (keys || []).map((key) => photos.find((p) => p.key === key)).filter(Boolean);
  return chosen.length ? chosen : photos.filter((p) => !p.aside).slice(0, 3);
}

export const albums = data.albums.filter((a) => a.images.length).map((album) => {
  const room = ROOMS[album.id] || PLASTER;
  const photos = toPhotos(album.images);
  const slug = slugify(album.title);
  return {
    id: album.id, slug, path: `/albums/${slug}`, title: album.title, photos,
    cover: photos.find((p) => p.url === album.thumbnail) || photos[0],
    hang: pickHang(photos, room.hang),
    room: painted(room.wall), intro: room.intro, book: room.book,
  };
});

// The guide's headings, in words a visitor would use.
const GUIDE_TITLES = {
  'Insider Information': 'When to go, and what to know', 'Must-See Attractions': 'What to see', 'Photography Tips': 'Taking photos there',
  'Hiking Trails': 'Walks', 'Activities and Experiences': 'Other things to do', 'Safety Tips': 'Staying safe',
};
// The cover leads, then the views, then signs, cars and drinks. Otherwise the order is the owner's.
const inOrder = (photos, cover) => [...photos].sort((a, b) => (b === cover) - (a === cover) || a.aside - b.aside);

const parksProject = data.projects.find((p) => p.id === 'us-national-parks');

export const PARKS_PATH = '/projects/us-national-parks';

export const parks = (parksProject?.galleries || []).filter((g) => g.images.length).map((gallery) => {
  const photos = toPhotos(gallery.images);
  const name = gallery.title.replace(/ National Park$/, '');
  const slug = slugify(name);
  const cover = photos.find((p) => p.key === PARK_COVERS[gallery.id]) || photos.find((p) => p.url === gallery.thumbnail) || photos[0];
  return {
    id: gallery.id, slug, path: `${PARKS_PATH}/${slug}`, title: gallery.title, name,
    state: gallery.state.replace(/\s*\/\s*/g, ' and '),
    guide: (gallery.content || []).map(({ Title, Description }) => ({
      title: GUIDE_TITLES[Title] || (Title.startsWith("What's Special") ? "What's special" : Title),
      points: Description.split('•').map(cleanPoint).filter(Boolean),
    })),
    cover, photos: inOrder(photos, cover), room: PARKS_ROOM, park: true,
  };
}).sort((a, b) => a.name.localeCompare(b.name));

// Bullets arrive as "🌅 Some *text*". The emoji goes; the emphasis is kept.
function cleanPoint(text) {
  return text.replace(/\s+/g, ' ').replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, '').trim();
}

const everyPhoto = [...albums, ...parks].flatMap((set) => set.photos.map((photo) => ({ photo, set })));
everyPhoto.forEach(({ photo, set }) => {
  photo.home = set;
  photo.path = `${set.path}/${photo.id}`;
  photo.room = photo.wall ? painted(photo.wall) : set.room;
});

export const allPhotos = everyPhoto.map(({ photo }) => photo);
export const newest = [...allPhotos].sort((a, b) => b.uploaded - a.uploaded);
export const findPhoto = (id) => everyPhoto.find(({ photo }) => photo.id === id);
const byKey = (key) => allPhotos.find((p) => p.key === key);

// A photo that only exists in heroImages has no page of its own.
function standalone(key) {
  const image = data.heroImages.find((i) => publicId(i.url) === key);
  if (!image) return null;
  const photo = toPhoto(image);
  return { ...photo, ...HERO_CAPTIONS[key], room: photo.wall ? painted(photo.wall) : PLASTER };
}

export const hero = { ...(byKey(HERO.id) || allPhotos[0]), room: { wall: HERO.wall, ink: HERO.ink } };

export const pairs = Object.fromEntries(Object.entries(PAIRS)
  .map(([name, { photos, line }]) => [name, { line, photos: photos.map((key) => byKey(key) || standalone(key)).filter(Boolean) }])
  .filter(([, { photos }]) => photos.length === 2));

export const series = SERIES.map(({ photos: keys, strip, ...rest }) => {
  const photos = keys.map(byKey).filter(Boolean);
  return { ...rest, path: `/series/${rest.slug}`, photos, cover: photos[0], hang: pickHang(photos, strip), room: photos[0]?.room, series: true };
}).filter((s) => s.photos.length > 2);

export const seriesWith = (photo) => series.filter((s) => s.photos.includes(photo));

// Photos to go to next: same series first, then the same things in the frame,
// then a similar colour. Never from the set already on screen.
export function related(photo, set, count = 3) {
  const mine = seriesWith(photo);
  const near = (a, b) => (a && b ? 1 - [1, 3, 5].reduce((t, i) => t + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0) / 765 : 0);
  return allPhotos
    .filter((p) => p !== photo && !p.aside && !set.photos.includes(p))
    .map((p) => ({ p, score: 2 * mine.filter((s) => s.photos.includes(p)).length + p.topics.filter((t) => photo.topics.includes(t)).length + 1.5 * near(p.tone, photo.tone) }))
    .sort((a, b) => b.score - a.score).slice(0, count).map(({ p }) => p);
}

// Colours in the order of the rainbow, then the greys from light to dark.
function hue(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const spread = max - Math.min(r, g, b);
  if (spread < 0.07) return null;
  const h = max === r ? ((g - b) / spread) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  return (h * 60 + 375) % 360; // starts just before red, so reds stay together
}
const colourKey = (p) => {
  const h = p.tone && hue(p.tone);
  return h === null ? [99, -luminance(p.tone || '#808080')] : [Math.floor(h / 14), -luminance(p.tone)];
};
export const byColour = [...allPhotos].sort((a, b) => {
  const [x, y] = [colourKey(a), colourKey(b)];
  return x[0] - y[0] || x[1] - y[1];
});

// Which states are finished, most complete first.
const done = new Set(parks.map((p) => p.name));
export const states = Object.entries(STATE_PARKS).map(([state, names]) => ({
  state, total: names.length, parks: parks.filter((p) => names.includes(p.name)), missing: names.filter((n) => !done.has(n)),
})).concat(
  // A park in a state that isn't listed yet still gets shown.
  parks.filter((p) => !Object.values(STATE_PARKS).flat().includes(p.name)).map((p) => ({ state: p.state, total: 0, parks: [p], missing: [] })),
).filter((s) => s.parks.length).sort((a, b) => a.missing.length - b.missing.length || b.total - a.total);
export const finishedStates = states.filter((s) => !s.missing.length && s.total > 1).map((s) => s.state);
export const parksToGo = [...map.parks.map((p) => p.name).filter((n) => !done.has(n)), ...map.offMap.map((n) => (n === 'American Samoa' ? 'National Park of American Samoa' : `${n}`))].sort();

const spot = (park) => map.parks.find((p) => p.name === park.name);
export const nearestParks = (park, count = 3) => {
  const here = spot(park);
  if (!here) return parks.filter((p) => p !== park).slice(0, count);
  const away = (p) => { const s = spot(p); return s ? Math.hypot(s.x - here.x, s.y - here.y) : Infinity; };
  return parks.filter((p) => p !== park).sort((a, b) => away(a) - away(b)).slice(0, count);
};

export const rawAlbums = data.albums;

// Addresses from the old site, so existing links and search results still work.
export const redirects = [
  ...albums.map((a) => [`/albums/${a.id}`, a.path]),
  ...parks.filter((p) => p.id !== p.slug).map((p) => [`${PARKS_PATH}/${p.id}`, p.path]),
  ['/projects', PARKS_PATH],
  ['/albums/street-photography', '/albums'],
  ['/albums/architecture', '/albums'],
  ['/contact', '/about'],
  ['/series', '/albums'],
].filter(([from]) => !albums.some((a) => a.path === from));
