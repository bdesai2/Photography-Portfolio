import { describe, expect, it } from 'vitest';
import { albums, findPhoto, hero, parks, redirects } from '../lib/catalog';
import { webCopy } from '../lib/cloudinary';
import { headTags, metaFor } from '../lib/meta';
import { PARKS_ROOM, PLASTER, ROOMS, NPS_CODES } from '../data/site';
import map from '../data/parks-map.json';
import data from '../data/images.json';

const sets = [...albums, ...parks];

// WCAG contrast between two hex colours, with `mix` of the ink over the wall.
function contrast(ink, wall, mix = 1) {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const w = rgb(wall);
  const a = light(rgb(ink).map((v, i) => v * mix + w[i] * (1 - mix)));
  const b = light(w);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe('catalog', () => {
  it('gives every photo a unique address, a description and known proportions', () => {
    const paths = sets.flatMap((s) => s.photos.map((p) => `${s.path}/${p.id}`));
    expect(new Set(paths).size).toBe(paths.length);
    sets.flatMap((s) => s.photos).forEach((p) => {
      expect(p.alt, p.key).toBeTruthy();
      expect(p.ratio, p.key).toBeGreaterThan(0.3);
    });
  });
  it('shows a repeated photo once', () => {
    const bigBend = data.projects[0].galleries.find((g) => g.id === 'big-bend');
    expect(bigBend.images).toHaveLength(8);
    expect(parks.find((p) => p.id === 'big-bend').photos).toHaveLength(6);
  });
  it('keeps every old album and park address working', () => {
    data.albums.forEach((a) => expect(redirects.some(([from]) => from === `/albums/${a.id}`)).toBe(true));
    parks.forEach((p) => expect(p.id === p.slug || redirects.some(([from]) => from.endsWith(`/${p.id}`))).toBe(true));
    redirects.forEach(([from, to]) => expect(from).not.toBe(to));
  });
  it('places every photographed park on the map and links it to nps.gov', () => {
    parks.forEach((p) => {
      expect(map.parks.some((m) => m.name === p.name), p.name).toBe(true);
      expect(NPS_CODES[p.id], p.name).toMatch(/^[a-z]{4}$/);
    });
    expect(map.parks.length + map.offMap.length).toBe(map.total);
  });
  it('has all the homepage photos', () => expect(hero).toHaveLength(6));
});

it('keeps text readable on every wall colour', () => {
  [PLASTER, PARKS_ROOM, ...Object.values(ROOMS), ...hero.map((h) => h.room)].forEach(({ ink, wall }) => {
    expect(contrast(ink, wall), wall).toBeGreaterThan(4.5);
    expect(contrast(ink, wall, 0.8), `soft text on ${wall}`).toBeGreaterThan(4.5);
  });
});

describe('page metadata', () => {
  it('never mentions the old placeholder site or unproven claims', () => {
    ['/', '/albums', '/book', '/about', ...sets.map((s) => s.path)].forEach((path) => {
      const head = headTags(metaFor(path));
      expect(head).toContain('rel="canonical" href="https://photofy.me');
      expect(head).not.toMatch(/yourportfolio|yourhandle|XXX|award/i);
    });
  });
  it('shares a photo with its own picture and address', () => {
    const { set, photo } = findPhoto('dsc08828-ogpu0h');
    const meta = metaFor(`${set.path}/${photo.id}`);
    expect(meta.title).toContain('Dusk, With Teeth');
    expect(meta.image).toContain('DSC08828_ogpu0h');
  });
  it('marks unknown pages as missing', () => {
    expect(metaFor('/albums/nope')).toMatchObject({ missing: true, noindex: true });
    expect(metaFor('/albums/wildlife/nope').missing).toBe(true);
  });
});

it('offers a web-size download, not the original', () => {
  expect(webCopy(albums[0].photos[0].url, 'x')).toMatch(/w_1600,h_1600.*fl_attachment:x/);
});
