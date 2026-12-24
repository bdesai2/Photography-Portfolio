// Turns images.json into what the pages need. images.json is written by the
// admin page, so anything typed there wins; photo-details.json only fills gaps.
import data from '../data/images.json';
import details from '../data/photo-details.json';
import { HERO, PARKS_ROOM, PLASTER, ROOMS } from '../data/site';

export const slugify = (text) => String(text)
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const publicId = (url) => url.split('/').pop().replace(/\.\w+$/, '');

export function detailsFor(url) {
  return details[publicId(url)] || {};
}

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
  };
}

function toPhotos(images = []) {
  const seen = new Set();
  return images.filter(({ url }) => !seen.has(url) && seen.add(url)).map(toPhoto);
}

function pickHang(photos, keys) {
  const chosen = (keys || []).map((key) => photos.find((p) => p.key === key)).filter(Boolean);
  return chosen.length ? chosen : photos.slice(0, 3);
}

export const albums = data.albums.filter((a) => a.images.length).map((album) => {
  const room = ROOMS[album.id] || PLASTER;
  const photos = toPhotos(album.images);
  const slug = slugify(album.title);
  return {
    id: album.id, slug, path: `/albums/${slug}`, title: album.title, photos,
    cover: photos.find((p) => p.url === album.thumbnail) || photos[0],
    hang: pickHang(photos, room.hang),
    room, book: room.book,
  };
});

const parksProject = data.projects.find((p) => p.id === 'us-national-parks');

export const PARKS_PATH = '/projects/us-national-parks';

export const parks = (parksProject?.galleries || []).filter((g) => g.images.length).map((gallery) => {
  const photos = toPhotos(gallery.images);
  const name = gallery.title.replace(/ National Park$/, '');
  const slug = slugify(name);
  return {
    id: gallery.id, slug, path: `${PARKS_PATH}/${slug}`, title: gallery.title, name,
    state: gallery.state.replace(/\s*\/\s*/g, ' and '),
    description: gallery.description,
    guide: (gallery.content || []).map(({ Title, Description }) => ({
      title: Title.startsWith("What's Special") ? "What's special" : Title,
      points: Description.split('•').map(cleanPoint).filter(Boolean),
    })),
    cover: photos.find((p) => p.url === gallery.thumbnail) || photos[0],
    photos, room: PARKS_ROOM, park: true,
  };
}).sort((a, b) => a.name.localeCompare(b.name));

// Bullets arrive as "🌅 Some *text*". The emoji goes; the emphasis is kept.
function cleanPoint(text) {
  return text.replace(/\s+/g, ' ').replace(/^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, '').trim();
}

const everyPhoto = [...albums, ...parks].flatMap((set) => set.photos.map((photo) => ({ photo, set })));

export const findPhoto = (id) => everyPhoto.find(({ photo }) => photo.id === id);

export const hero = HERO.map((slide) => {
  const listed = everyPhoto.find(({ photo }) => photo.key === slide.id);
  const standalone = data.heroImages.find((i) => publicId(i.url) === slide.id);
  const photo = listed?.photo || (standalone && toPhoto(standalone));
  if (!photo) return null; // removed in the admin page
  return {
    ...photo,
    title: slide.title || photo.title,
    description: slide.description || photo.description,
    alt: slide.alt || photo.alt,
    place: slide.place,
    path: listed && `${listed.set.path}/${listed.photo.id}`,
    set: listed?.set,
    room: { wall: slide.wall, ink: slide.ink },
  };
}).filter(Boolean);

export const rawAlbums = data.albums;

// Addresses from the old site, so existing links and search results still work.
export const redirects = [
  ...albums.map((a) => [`/albums/${a.id}`, a.path]),
  ...parks.filter((p) => p.id !== p.slug).map((p) => [`${PARKS_PATH}/${p.id}`, p.path]),
  ['/projects', PARKS_PATH],
  ['/albums/street-photography', '/albums'],
  ['/albums/architecture', '/albums'],
  ['/contact', '/about'],
].filter(([from]) => !albums.some((a) => a.path === from));
