import { expect, it, vi } from 'vitest';

// What the admin page saves for a new photo: no colours, topics or details.
vi.mock('../data/images.json', async (original) => {
  const data = structuredClone((await original()).default);
  const bare = { url: 'https://res.cloudinary.com/du9uhtjxi/image/upload/v1900000000/new_photo.jpg', title: 'New Fox', description: 'Red.', alt: 'A fox.', tags: ['fox', 'wildlife', 'dusk'], width: 3000, height: 2000 };
  data.albums.find((a) => a.title === 'Wildlife').images.push(bare);
  data.albums.push({ id: 99, title: 'Weddings', thumbnail: bare.url, images: [{ ...bare, url: bare.url.replace('new_photo', 'another') }] });
  return { default: data };
});

it('shows a photo and a collection added in the admin page everywhere', async () => {
  const { albums, byColour, findPhoto, newest, related } = await import('../lib/catalog');
  const { headTags, metaFor } = await import('../lib/meta');
  const { photo, set } = findPhoto('new-photo');
  expect(photo.topics).toEqual(['animals', 'lowsun']);
  expect(photo.room).toEqual(set.room);
  expect(byColour).toContain(photo);
  expect(newest.slice(0, 2)).toContain(photo);
  expect(related(photo, set)).toHaveLength(3);
  const weddings = albums.find((a) => a.slug === 'weddings');
  expect(weddings.photos[0].room.wall).toBe('#F3F4F2');
  expect(headTags(metaFor('/albums/weddings/another'))).toContain('New Fox');
});
