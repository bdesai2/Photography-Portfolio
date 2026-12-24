import { describe, expect, it } from 'vitest';
import { albums, allPhotos, byColour, findPhoto, hero, nearestParks, newest, pairs, parks, redirects, related, series, states } from '../lib/catalog';
import { layRows } from '../lib/rows';
import { newRound, pool } from '../components/WhichPark';
import { tipFor } from '../components/ParkGuide';
import { webCopy } from '../lib/cloudinary';
import { headTags, metaFor } from '../lib/meta';
import { NPS_CODES, PARK_COVERS, PARKS_ROOM, PLASTER, STATE_PARKS } from '../data/site';
import { SERIES } from '../data/series';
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
  it('has the opening photo, every pair and every photo named in a series', () => {
    expect(hero.path).toBe('/albums/wildlife/dsc08828-ogpu0h');
    expect(Object.keys(pairs)).toHaveLength(4);
    SERIES.forEach((s, i) => {
      expect(series[i].photos, s.slug).toHaveLength(s.photos.length);
      expect(new Set(s.photos).size, s.slug).toBe(s.photos.length);
      s.strip.forEach((id) => expect(s.photos, s.slug).toContain(id));
    });
  });
  it('gives every photo a title, a wall colour and a tip that exists in its park guide', () => {
    allPhotos.forEach((p) => {
      expect(p.title, p.key).toBeTruthy();
      expect(p.wall, p.key).toMatch(/^#[0-9a-f]{6}$/i);
      if (p.tip) expect(tipFor(p), `${p.key}: ${p.tip}`).toBeTruthy();
    });
  });
  it('names real parks in the state lists and real photos as covers', () => {
    const known = [...map.parks.map((p) => p.name)];
    Object.values(STATE_PARKS).flat().forEach((name) => expect(known, name).toContain(name));
    expect(states.flatMap((s) => s.parks)).toHaveLength(parks.length);
    expect(states.find((s) => s.state === 'Texas').missing).toEqual(['Guadalupe Mountains']);
    Object.entries(PARK_COVERS).forEach(([id, key]) => expect(parks.find((p) => p.id === id).cover.key).toBe(key));
  });
  it('lists every photo once by colour and by date', () => {
    [byColour, newest].forEach((list) => expect(new Set(list).size).toBe(allPhotos.length));
    expect(newest[0].uploaded).toBeGreaterThan(newest.at(-1).uploaded);
  });
  it('suggests photos from outside the set on screen, and other parks nearby', () => {
    allPhotos.forEach((p) => {
      const more = related(p, p.home);
      expect(more).toHaveLength(3);
      more.forEach((m) => expect(m.home).not.toBe(p.home));
    });
    expect(nearestParks(parks.find((p) => p.name === 'Arches'))[0].name).toBe('Canyonlands');
  });
});

it('keeps text readable on every wall colour', () => {
  [PLASTER, PARKS_ROOM, ...albums.map((a) => a.room), hero.room, ...allPhotos.map((p) => p.room)].forEach(({ ink, wall }) => {
    expect(contrast(ink, wall), wall).toBeGreaterThan(4.5);
    expect(contrast(ink, wall, 0.8), `soft text on ${wall}`).toBeGreaterThan(4.5);
  });
});

describe('page metadata', () => {
  it('never mentions the old placeholder site or unproven claims', () => {
    ['/', '/albums', '/photos', '/book', ...series.map((s) => s.path), '/about', ...sets.map((s) => s.path)].forEach((path) => {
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
  it('points a photo opened from a series at its own page', () => {
    series.forEach((s) => s.photos.forEach((p) => {
      const meta = metaFor(`${s.path}/${p.id}`);
      expect(meta.canonical).toBe(`https://photofy.me${p.path}`);
      expect(meta.missing).toBeFalsy();
    }));
  });
  it('marks unknown pages as missing', () => {
    expect(metaFor('/albums/nope')).toMatchObject({ missing: true, noindex: true });
    expect(metaFor('/albums/wildlife/nope').missing).toBe(true);
  });
});

it('offers a web-size download, not the original', () => {
  expect(webCopy(albums[0].photos[0].url, 'x')).toMatch(/w_1600,h_1600.*fl_attachment:x/);
});

it('lays out any number of photos without losing one or overfilling a row', () => {
  for (let n = 1; n <= 20; n += 1) {
    const photos = Array.from({ length: n }, (_, i) => ({ id: i, ratio: [1.5, 0.67, 2.2, 0.75, 1.33][(i * 3) % 5] }));
    const laid = layRows(photos);
    expect(laid.map((l) => l.photo)).toEqual(photos);
    const rows = Object.groupBy(laid, (l) => l.row);
    Object.values(rows).forEach((row) => expect(row.reduce((t, l) => t + l.width, 0)).toBeLessThanOrEqual(1.0001));
  }
});

it('asks about a park with four different answers, one of them right', () => {
  const asked = [];
  for (let i = 0; i < 40; i += 1) {
    const { photo, park, options } = newRound(asked);
    expect(asked).not.toContain(photo.id);
    asked.push(photo.id);
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(park);
  }
  // The description is read out before the answer, so it mustn't name the park.
  expect(new Set(pool.map(({ park }) => park)).size).toBe(parks.length);
  pool.forEach(({ photo, park }) => expect(photo.alt).not.toMatch(new RegExp(park.name.split(' ')[0] === 'Mount' ? 'Rainier' : park.name)));
});
