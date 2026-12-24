// Backend for the /admin upload page. Every action requires ADMIN_PASSPHRASE.
// Netlify environment variables: ADMIN_PASSPHRASE, CLOUDINARY_API_KEY,
// CLOUDINARY_API_SECRET, ANTHROPIC_API_KEY, GITHUB_TOKEN.
const crypto = require('crypto');
const { captionImage } = require('../lib/caption');

const CLOUD_NAME = 'du9uhtjxi';
const REPO = 'bdesai2/Photography-Portfolio';
const BRANCH = 'main';
const DATA_PATH = 'src/data/images.json';
const URL_PREFIX = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/`;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function env(name) {
  const value = process.env[name];
  if (!value) throw new HttpError(500, `${name} is not set in Netlify`);
  return value;
}

const sha = (algorithm, text) => crypto.createHash(algorithm).update(text).digest();

// The page URL-encodes the passphrase because HTTP headers only carry ASCII safely.
function decode(value) {
  try {
    return decodeURIComponent(String(value || ''));
  } catch {
    return '';
  }
}

async function authorize(given) {
  const expected = env('ADMIN_PASSPHRASE').trim();
  if (expected.length < 12) throw new HttpError(500, 'ADMIN_PASSPHRASE must be at least 12 characters');
  if (!crypto.timingSafeEqual(sha('sha256', decode(given).trim()), sha('sha256', expected))) {
    await new Promise((resolve) => setTimeout(resolve, 1000)); // slow down guessing
    throw new HttpError(401, 'Wrong passphrase');
  }
}

// With a publicId, the upload overwrites that photo and clears Cloudinary's cached copies.
function signUpload(publicId) {
  const params = { allowed_formats: 'jpg,png,webp', timestamp: Math.floor(Date.now() / 1000) };
  if (publicId !== undefined) {
    if (!/^[\w-]{1,100}$/.test(publicId)) throw new HttpError(400, 'Not a valid photo id');
    Object.assign(params, { invalidate: 'true', overwrite: 'true', public_id: publicId });
  }
  // Cloudinary signs the parameters in alphabetical order, followed by the secret.
  const toSign = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join('&');
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    fields: { api_key: env('CLOUDINARY_API_KEY'), ...params, signature: sha('sha1', toSign + env('CLOUDINARY_API_SECRET')).toString('hex') },
  };
}

function checkUrl(url) {
  if (typeof url !== 'string' || !url.startsWith(URL_PREFIX)) throw new HttpError(400, 'Not a photo from this Cloudinary account');
  return url;
}

const text = (value) => String(value || '').trim().slice(0, 1000);

function cleanImage(image) {
  return {
    url: checkUrl(image && image.url),
    title: text(image.title),
    description: text(image.description),
    tags: (Array.isArray(image.tags) ? image.tags : []).map(text).filter(Boolean).slice(0, 15),
    alt: text(image.alt),
    ...size(image),
  };
}

// Width and height let the page reserve the right space before a photo loads.
function size({ width, height }) {
  const ok = [width, height].every((n) => Number.isInteger(n) && n > 0 && n < 100000);
  return ok ? { width, height } : {};
}

async function github(method, body) {
  const url = `https://api.github.com/repos/${REPO}/contents/${DATA_PATH}${method === 'GET' ? `?ref=${BRANCH}` : ''}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${env('GITHUB_TOKEN')}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'photo-admin',
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new HttpError(res.status === 409 ? 409 : 502, `GitHub returned ${res.status}`);
  return res.json();
}

// The collections, and the national park galleries, which are managed the same way.
const galleriesOf = (data) => (data.projects || []).flatMap((project) => project.galleries || []);
const view = (data) => ({ albums: data.albums, parks: galleriesOf(data) });

async function readData() {
  const file = await github('GET');
  return { sha: file.sha, data: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) };
}

// Applies `change` to the latest images.json and commits it. `change` returns
// the commit message and result, or no message when there is nothing to save.
async function save(change) {
  for (let attempt = 1; ; attempt += 1) {
    const { sha: fileSha, data } = await readData();
    const { message, result } = change(data);
    if (!message) return { ...result, ...view(data) };
    try {
      await github('PUT', {
        message,
        content: Buffer.from(`${JSON.stringify(data, null, 2)}\n`).toString('base64'),
        sha: fileSha,
        branch: BRANCH,
      });
      return { ...result, ...view(data) };
    } catch (err) {
      if (err.status !== 409 || attempt >= 2) throw err; // 409: file changed under us
    }
  }
}

function findAlbum(data, albumId) {
  const same = (a) => String(a.id) === String(albumId);
  const album = data.albums.find(same) || galleriesOf(data).find(same);
  if (!album) throw new HttpError(400, 'Album not found');
  return album;
}

// Appends the photos to one album. Photos already there are skipped.
function publish(albumId, images) {
  if (!Array.isArray(images) || images.length === 0 || images.length > 50) {
    throw new HttpError(400, 'Send between 1 and 50 photos');
  }
  const cleaned = images.map(cleanImage);
  return save((data) => {
    const album = findAlbum(data, albumId);
    const existing = new Set(album.images.map((i) => i.url));
    const added = cleaned.filter((i) => !existing.has(i.url) && existing.add(i.url));
    album.images.push(...added);
    return {
      message: added.length && `Add ${added.length} photo(s) to ${album.title}`,
      result: { added: added.length, album: album.title },
    };
  });
}

// Takes photos out of an album and returns them. An album is never left empty,
// and its cover is replaced if the cover photo is one of those leaving.
function take(album, urls) {
  const wanted = new Set(Array.isArray(urls) ? urls : []);
  const taken = album.images.filter((i) => wanted.has(i.url));
  if (taken.length === 0 || taken.length !== wanted.size) {
    throw new HttpError(409, 'Those photos have changed. Reload and try again.');
  }
  if (taken.length === album.images.length) throw new HttpError(400, 'An album needs at least one photo');
  album.images = album.images.filter((i) => !wanted.has(i.url));
  if (wanted.has(album.thumbnail)) album.thumbnail = album.images[0].url;
  return taken;
}

// Removes photos from the site only. The files stay in Cloudinary.
const remove = (albumId, urls) => save((data) => {
  const album = findAlbum(data, albumId);
  const count = take(album, urls).length;
  return { message: `Remove ${count} photo(s) from ${album.title}`, result: { count } };
});

const move = (albumId, toId, urls) => save((data) => {
  const from = findAlbum(data, albumId);
  const to = findAlbum(data, toId);
  if (from === to) throw new HttpError(400, 'Choose a different album');
  const taken = take(from, urls);
  const existing = new Set(to.images.map((i) => i.url));
  to.images.push(...taken.filter((i) => !existing.has(i.url)));
  return { message: `Move ${taken.length} photo(s) from ${from.title} to ${to.title}`, result: { count: taken.length } };
});

const setCover = (albumId, url) => save((data) => {
  const album = findAlbum(data, albumId);
  if (!album.images.some((i) => i.url === url)) throw new HttpError(409, 'That photo has changed. Reload and try again.');
  if (album.thumbnail === url) return { result: {} };
  album.thumbnail = url;
  return { message: `Change the ${album.title} cover`, result: {} };
});

const edit = (albumId, url, caption) => save((data) => {
  const album = findAlbum(data, albumId);
  const image = album.images.find((i) => i.url === url);
  if (!image) throw new HttpError(409, 'That photo has changed. Reload and try again.');
  const { title, description, tags, alt } = cleanImage({ ...caption, url });
  Object.assign(image, { title, description, tags, alt });
  return { message: `Edit a caption in ${album.title}`, result: {} };
});

const publicId = (url) => url.split('/').pop().replace(/\.\w+$/, '');

// A replacement is uploaded under the same Cloudinary id, so the photo keeps its
// colours, series, pairs and page address. Every place that holds the old address,
// in a collection, a park or the homepage, is pointed at the new one.
const replace = (oldUrl, newUrl, dimensions) => {
  checkUrl(oldUrl);
  checkUrl(newUrl);
  if (publicId(oldUrl) !== publicId(newUrl)) throw new HttpError(400, 'The new file must replace the same photo');
  const oldVersion = Number(oldUrl.match(/\/v(\d+)\//)?.[1] || 0);
  return save((data) => {
    let found = 0;
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }
      const isPhoto = node.url === oldUrl;
      Object.entries(node).forEach(([key, value]) => {
        if (value === oldUrl) {
          node[key] = newUrl;
          found += 1;
        } else {
          walk(value);
        }
      });
      if (isPhoto) {
        delete node.width;
        delete node.height;
        Object.assign(node, size(dimensions));
        node.added = node.added || oldVersion; // keeps its place in "newest": the address carries the upload time
      }
    };
    walk(data);
    if (!found) throw new HttpError(409, 'That photo has changed. Reload and try again.');
    return { message: `Replace the photo ${publicId(newUrl)}`, result: { found } };
  });
};

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') throw new HttpError(405, 'POST only');
    await authorize(event.headers['x-admin-passphrase']);
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch {
      throw new HttpError(400, 'Invalid JSON');
    }
    switch (body.action) {
      case 'login':
        return reply(200, { ok: true });
      case 'sign':
        return reply(200, signUpload(body.publicId));
      case 'caption':
        return reply(200, await captionImage(checkUrl(body.url)));
      case 'publish':
        return reply(200, await publish(body.albumId, body.images));
      case 'list':
        return reply(200, view((await readData()).data));
      case 'delete':
        return reply(200, await remove(body.albumId, body.urls));
      case 'move':
        return reply(200, await move(body.albumId, body.toId, body.urls));
      case 'edit':
        return reply(200, await edit(body.albumId, body.url, body.caption));
      case 'replace':
        return reply(200, await replace(body.oldUrl, body.newUrl, { width: body.width, height: body.height }));
      case 'cover':
        return reply(200, await setCover(body.albumId, body.url));
      default:
        throw new HttpError(400, 'Unknown action');
    }
  } catch (err) {
    console.error(err);
    return reply(err.status || 500, { error: err.message });
  }
};
