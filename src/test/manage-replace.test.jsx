import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ManagePhotos from '../components/ManagePhotos';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const PREFIX = 'https://res.cloudinary.com/du9uhtjxi/image/upload/v1/';
const lists = {
  albums: [{ id: 1, title: 'Portraits', thumbnail: `${PREFIX}a.jpg`, images: [{ url: `${PREFIX}a.jpg`, title: 'A' }] }],
  parks: [{ id: 'zion', title: 'Zion National Park', thumbnail: `${PREFIX}DSC01_abc123.jpg`, images: [{ url: `${PREFIX}DSC01_abc123.jpg`, title: 'Zion view' }] }],
};

it('uploads a new file over the chosen park photo, then swaps its address', async () => {
  const api = vi.fn(async () => lists);
  const onUpload = vi.fn(async () => ({ url: `${PREFIX.replace('v1', 'v2')}DSC01_abc123.jpg`, width: 4000, height: 3000 }));
  render(<ManagePhotos api={api} onUpload={onUpload} />);
  fireEvent.change(await screen.findByLabelText('Album to manage'), { target: { value: 'zion' } });
  fireEvent.click(screen.getByLabelText('Zion view'));
  fireEvent.click(screen.getByText('Replace photo'));
  const file = new File(['x'], 'better.jpg', { type: 'image/jpeg' });

  vi.spyOn(window, 'confirm').mockReturnValueOnce(false);
  fireEvent.change(screen.getByLabelText('New file for the photo'), { target: { files: [file] } });
  expect(onUpload).not.toHaveBeenCalled(); // declined

  vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
  fireEvent.change(screen.getByLabelText('New file for the photo'), { target: { files: [file] } });
  await screen.findByText(/Photo replaced/);
  expect(onUpload).toHaveBeenCalledWith(file, 'DSC01_abc123');
  expect(api).toHaveBeenLastCalledWith('replace', { oldUrl: `${PREFIX}DSC01_abc123.jpg`, newUrl: `${PREFIX.replace('v1', 'v2')}DSC01_abc123.jpg`, width: 4000, height: 3000 });
});

it('only offers moves within collections or within parks', async () => {
  render(<ManagePhotos api={async () => ({ ...lists, albums: [...lists.albums, { id: 2, title: 'Wildlife', images: [{ url: `${PREFIX}b.jpg` }] }] })} onUpload={vi.fn()} />);
  fireEvent.change(await screen.findByLabelText('Album to manage'), { target: { value: '1' } });
  fireEvent.click(screen.getByLabelText('A'));
  const options = Array.from(screen.getByLabelText('Move to album').options).map((o) => o.textContent);
  expect(options).toEqual(['Move to…', 'Wildlife']);
});
