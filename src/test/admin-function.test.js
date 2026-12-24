// @vitest-environment node
import { createRequire } from 'node:module';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const { handler } = createRequire(import.meta.url)('../../netlify/functions/admin.js');
const PASS = 'correct horse battery';
const PREFIX = 'https://res.cloudinary.com/du9uhtjxi/image/upload/v1/';
let file;
let saved;

const call = (body, pass = PASS) => handler({ httpMethod: 'POST', headers: { 'x-admin-passphrase': encodeURIComponent(pass) }, body: JSON.stringify(body) });

beforeEach(() => {
  vi.stubEnv('ADMIN_PASSPHRASE', PASS);
  vi.stubEnv('GITHUB_TOKEN', 'test');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  file = { albums: [{ id: 1, title: 'Portraits', thumbnail: `${PREFIX}a.jpg`, images: [{ url: `${PREFIX}a.jpg`, width: 30, height: 20 }] }], projects: ['untouched'] };
  saved = null;
  vi.stubGlobal('fetch', vi.fn(async (url, { method, body }) => {
    if (method === 'PUT') saved = JSON.parse(Buffer.from(JSON.parse(body).content, 'base64').toString());
    return { ok: true, json: async () => ({ sha: 'x', content: Buffer.from(JSON.stringify(file)).toString('base64') }) };
  }));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('refuses a wrong passphrase', async () => {
  expect((await call({ action: 'list' }, 'wrong')).statusCode).toBe(401);
  expect(fetch).not.toHaveBeenCalled();
});

it('edits one caption and leaves everything else alone', async () => {
  const res = await call({ action: 'edit', albumId: 1, url: `${PREFIX}a.jpg`, caption: { title: ' New title ', description: 'D', alt: 'A', tags: ['x', ''] } });
  expect(res.statusCode).toBe(200);
  expect(saved.albums[0].images[0]).toEqual({ url: `${PREFIX}a.jpg`, width: 30, height: 20, title: 'New title', description: 'D', alt: 'A', tags: ['x'] });
  expect(saved.projects).toEqual(['untouched']);
});

it('stores the size of new photos and ignores nonsense sizes', async () => {
  await call({ action: 'publish', albumId: 1, images: [{ url: `${PREFIX}b.jpg`, width: 3000, height: 2000 }, { url: `${PREFIX}c.jpg`, width: '9', height: -1 }] });
  expect(saved.albums[0].images[1]).toMatchObject({ width: 3000, height: 2000 });
  expect(saved.albums[0].images[2]).not.toHaveProperty('width');
});

it('refuses photos from anywhere else', async () => {
  expect((await call({ action: 'edit', albumId: 1, url: 'https://evil.example/a.jpg', caption: {} })).statusCode).toBe(409);
  expect((await call({ action: 'publish', albumId: 1, images: [{ url: 'https://evil.example/a.jpg' }] })).statusCode).toBe(400);
  expect(saved).toBe(null);
});

const OLD = `${PREFIX}DSC01_abc123.jpg`;
const NEW = 'https://res.cloudinary.com/du9uhtjxi/image/upload/v2/DSC01_abc123.png';

it('replaces a photo everywhere it appears and keeps its identity', async () => {
  file = {
    heroImages: [{ url: OLD, alt: 'hero' }],
    albums: [{ id: 1, title: 'Portraits', thumbnail: OLD, images: [{ url: OLD, title: 'Keep me', width: 30, height: 20 }, { url: `${PREFIX}other.jpg` }] }],
    projects: [{ id: 'parks', thumbnail: `${PREFIX}other.jpg`, galleries: [{ id: 'zion', thumbnail: OLD, images: [{ url: OLD }] }] }],
  };
  const res = await call({ action: 'replace', oldUrl: OLD, newUrl: NEW, width: 4000, height: 3000 });
  expect(res.statusCode).toBe(200);
  expect(JSON.parse(res.body).found).toBe(5);
  expect(JSON.stringify(saved)).not.toContain(OLD);
  expect(saved.heroImages[0].url).toBe(NEW);
  expect(saved.albums[0]).toMatchObject({ thumbnail: NEW });
  expect(saved.albums[0].images[0]).toEqual({ url: NEW, title: 'Keep me', width: 4000, height: 3000, added: 1 });
  expect(saved.albums[0].images[1]).toEqual({ url: `${PREFIX}other.jpg` });
  expect(saved.projects[0].galleries[0].images[0]).toMatchObject({ url: NEW, added: 1 });
  expect(saved.projects[0].thumbnail).toBe(`${PREFIX}other.jpg`);
});

it('drops a stale size when the new size is unknown, and keeps the first upload time', async () => {
  file = { albums: [{ id: 1, title: 'P', thumbnail: OLD, images: [{ url: OLD, width: 30, height: 20, added: 7 }] }] };
  await call({ action: 'replace', oldUrl: OLD, newUrl: NEW });
  expect(saved.albums[0].images[0]).toEqual({ url: NEW, added: 7 });
});

it('only replaces a photo with a new file for the same photo', async () => {
  file = { albums: [{ id: 1, title: 'P', thumbnail: OLD, images: [{ url: OLD }] }] };
  expect((await call({ action: 'replace', oldUrl: OLD, newUrl: `${PREFIX}different.jpg` })).statusCode).toBe(400);
  expect((await call({ action: 'replace', oldUrl: OLD, newUrl: 'https://evil.example/DSC01_abc123.jpg' })).statusCode).toBe(400);
  expect((await call({ action: 'replace', oldUrl: `${PREFIX}DSC99_zzz999.jpg`, newUrl: `${PREFIX}DSC99_zzz999.png` })).statusCode).toBe(409);
  expect(saved).toBe(null);
});

it('signs an overwrite upload for one photo id only', async () => {
  vi.stubEnv('CLOUDINARY_API_KEY', 'key');
  vi.stubEnv('CLOUDINARY_API_SECRET', 'secret');
  const { createHash } = await import('node:crypto');
  const { fields } = JSON.parse((await call({ action: 'sign', publicId: 'DSC01_abc123' })).body);
  const text = `allowed_formats=jpg,png,webp&invalidate=true&overwrite=true&public_id=DSC01_abc123&timestamp=${fields.timestamp}secret`;
  expect(fields).toMatchObject({ api_key: 'key', overwrite: 'true', invalidate: 'true', public_id: 'DSC01_abc123' });
  expect(fields.signature).toBe(createHash('sha1').update(text).digest('hex'));
  expect((await call({ action: 'sign', publicId: '../x' })).statusCode).toBe(400);
  const plain = JSON.parse((await call({ action: 'sign' })).body).fields;
  expect(plain).not.toHaveProperty('overwrite');
});

it('lists national park galleries and manages them like collections', async () => {
  file = { albums: [{ id: 1, title: 'P', thumbnail: OLD, images: [{ url: OLD }] }], projects: [{ id: 'parks', galleries: [{ id: 'zion', title: 'Zion', thumbnail: OLD, images: [{ url: OLD }, { url: `${PREFIX}b.jpg` }] }] }] };
  expect(JSON.parse((await call({ action: 'list' })).body).parks.map((g) => g.id)).toEqual(['zion']);
  await call({ action: 'cover', albumId: 'zion', url: `${PREFIX}b.jpg` });
  expect(saved.projects[0].galleries[0].thumbnail).toBe(`${PREFIX}b.jpg`);
});
