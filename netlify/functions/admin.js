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

function signUpload() {
  const timestamp = Math.floor(Date.now() / 1000);
  const allowed_formats = 'jpg,png,webp';
  const signature = sha('sha1', `allowed_formats=${allowed_formats}&timestamp=${timestamp}${env('CLOUDINARY_API_SECRET')}`).toString('hex');
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    fields: { api_key: env('CLOUDINARY_API_KEY'), timestamp, allowed_formats, signature },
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
  };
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

// Appends the photos to one album and commits. Photos already there are skipped.
async function publish(albumId, images) {
  if (!Array.isArray(images) || images.length === 0 || images.length > 50) {
    throw new HttpError(400, 'Send between 1 and 50 photos');
  }
  const cleaned = images.map(cleanImage);

  for (let attempt = 1; ; attempt += 1) {
    const file = await github('GET');
    const data = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    const album = data.albums.find((a) => String(a.id) === String(albumId));
    if (!album) throw new HttpError(400, 'Album not found');

    const existing = new Set(album.images.map((i) => i.url));
    const added = cleaned.filter((i) => !existing.has(i.url) && existing.add(i.url));
    if (added.length === 0) return { added: 0, album: album.title };
    album.images.push(...added);

    try {
      await github('PUT', {
        message: `Add ${added.length} photo(s) to ${album.title}`,
        content: Buffer.from(`${JSON.stringify(data, null, 2)}\n`).toString('base64'),
        sha: file.sha,
        branch: BRANCH,
      });
      return { added: added.length, album: album.title };
    } catch (err) {
      if (err.status !== 409 || attempt >= 2) throw err; // 409: file changed under us
    }
  }
}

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
        return reply(200, signUpload());
      case 'caption':
        return reply(200, await captionImage(checkUrl(body.url)));
      case 'publish':
        return reply(200, await publish(body.albumId, body.images));
      default:
        throw new HttpError(400, 'Unknown action');
    }
  } catch (err) {
    console.error(err);
    return reply(err.status || 500, { error: err.message });
  }
};
