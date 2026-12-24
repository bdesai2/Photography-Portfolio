import React, { useEffect, useRef, useState } from 'react';
import { detailsFor } from '../lib/catalog';

const FIELDS = ['title', 'description', 'alt', 'tags'];

// Edit captions, replace, move, delete and set covers. Reads the lists from GitHub, so
// they are current even while the site is still redeploying. `onUpload(file, publicId)`
// uploads a file over an existing photo and returns its new address and size.
export default function ManagePhotos({ api, onUpload }) {
  const [albums, setAlbums] = useState(null);
  const [parks, setParks] = useState([]);
  const fileInput = useRef(null);
  const [albumId, setAlbumId] = useState('');
  const [selected, setSelected] = useState([]);
  const [toId, setToId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [caption, setCaption] = useState(null); // the caption being edited

  const run = async (action, payload, done) => {
    setBusy(true);
    setMessage('');
    try {
      const result = await api(action, typeof payload === 'function' ? await payload() : payload);
      setAlbums(result.albums);
      setParks(result.parks || []);
      setSelected([]);
      setCaption(null);
      if (done) setMessage(`${done} The site updates in a few minutes.`);
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };

  useEffect(() => {
    run('list');
    // Load once when the tab opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!albums) return <p role="status">{message || 'Loading albums…'}</p>;

  const album = [...albums, ...parks].find((a) => String(a.id) === albumId);
  // Photos only move between collections, or between parks, never across.
  const others = (parks.includes(album) ? parks : albums).filter((a) => a !== album);
  const target = others.find((a) => String(a.id) === toId);
  const count = selected.length;

  const chooseAlbum = (id) => {
    setAlbumId(id);
    setSelected([]);
    setCaption(null);
    setToId('');
    setMessage('');
  };
  const toggle = (url) => {
    setCaption(null);
    setSelected((list) => (list.includes(url) ? list.filter((u) => u !== url) : [...list, url]));
  };
  // Starts from what the site shows now, including captions that only exist in photo-details.json.
  const editCaption = () => {
    const image = album.images.find((i) => i.url === selected[0]);
    const filled = Object.fromEntries(Object.entries(image).filter(([, value]) => value?.length));
    const { title = '', description = '', alt = '', tags = [] } = { ...detailsFor(image.url), ...filled };
    setCaption({ title, description, alt, tags: tags.join(', ') });
  };
  const saveCaption = () => run('edit', { albumId, url: selected[0], caption: { ...caption, tags: caption.tags.split(',') } }, 'Caption saved.');
  const replace = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm(`Replace this photo with ${file.name}? Its caption and web address stay the same, but the old file is overwritten and can't be brought back.`)) return;
    const oldUrl = selected[0];
    run('replace', async () => {
      const { url, width, height } = await onUpload(file, oldUrl.split('/').pop().replace(/\.\w+$/, ''));
      return { oldUrl, newUrl: url, width, height };
    }, 'Photo replaced.');
  };
  const remove = () => {
    if (!window.confirm(`Delete ${count} photo(s) from ${album.title}?`)) return;
    run('delete', { albumId, urls: selected }, `Deleted ${count} photo(s).`);
  };

  return (
    <div className="admin-manage">
      <label>
        Album to manage
        <select value={albumId} disabled={busy} onChange={(e) => chooseAlbum(e.target.value)}>
          <option value="">Choose an album…</option>
          <optgroup label="Collections">
            {albums.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.images.length})</option>)}
          </optgroup>
          <optgroup label="National parks">
            {parks.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.images.length})</option>)}
          </optgroup>
        </select>
      </label>

      {album && (
        <>
          <p>Tap photos to select them.</p>
          <div className="admin-grid">
            {album.images.map((image) => {
              const picked = selected.includes(image.url);
              return (
                <button key={image.url} aria-pressed={picked} aria-label={image.title || image.alt || image.url.split('/').pop()} disabled={busy} onClick={() => toggle(image.url)}>
                  <img src={image.url.replace('/upload/', '/upload/c_fill,w_300,h_300,q_auto/')} alt="" loading="lazy" />
                  {album.thumbnail === image.url && <span>Cover</span>}
                </button>
              );
            })}
          </div>

          {/* Stays on screen while scrolling a long album. */}
          {caption && (
            <form className="admin-draft" onSubmit={(e) => { e.preventDefault(); saveCaption(); }}>
              {FIELDS.map((field) => (
                <label key={field}>
                  {{ title: 'Title', description: 'Description', alt: 'Description for screen readers', tags: 'Tags, comma separated' }[field]}
                  <textarea rows={field === 'title' ? 1 : 2} value={caption[field]} onChange={(e) => setCaption({ ...caption, [field]: e.target.value })} />
                </label>
              ))}
              <button className="button" disabled={busy}>Save caption</button>
            </form>
          )}

          <input ref={fileInput} type="file" accept="image/*" hidden aria-label="New file for the photo" onChange={replace} />

          {count > 0 && (
            <div className="admin-actions">
              <select aria-label="Move to album" value={toId} disabled={busy} onChange={(e) => setToId(e.target.value)}>
                <option value="">Move to…</option>
                {others.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
              <div className="admin-buttons">
                <button className="button" disabled={busy || !target} onClick={() => run('move', { albumId, toId, urls: selected }, `Moved ${count} photo(s) to ${target.title}.`)}>Move {count}</button>
                <button className="button" disabled={busy || count !== 1} onClick={editCaption}>Edit caption</button>
                <button className="button" disabled={busy || count !== 1} onClick={() => fileInput.current.click()}>Replace photo</button>
                <button className="button" disabled={busy || count !== 1} onClick={() => run('cover', { albumId, url: selected[0] }, 'Cover changed.')}>Make cover</button>
                <button className="button danger" disabled={busy} onClick={remove}>Delete {count}</button>
              </div>
              <p>Delete removes photos from the site. The files stay in Cloudinary.</p>
            </div>
          )}
        </>
      )}

      {busy && <p role="status">Saving…</p>}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
