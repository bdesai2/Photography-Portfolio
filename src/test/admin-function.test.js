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
