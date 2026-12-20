import React, { useEffect, useState } from 'react';

const select = 'w-full rounded bg-neutral-800 text-white border border-neutral-700 px-3 py-2';
const button = 'rounded-lg bg-white text-neutral-900 font-semibold px-4 py-2 disabled:opacity-40';

// Move, delete and set covers. Reads the album list from GitHub, so it is
// current even while the site is still redeploying.
export default function ManagePhotos({ api }) {
  const [albums, setAlbums] = useState(null);
  const [albumId, setAlbumId] = useState('');
  const [selected, setSelected] = useState([]);
  const [toId, setToId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const run = async (action, payload, done) => {
    setBusy(true);
    setMessage('');
    try {
      const result = await api(action, payload);
      setAlbums(result.albums);
      setSelected([]);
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

  const album = albums.find((a) => String(a.id) === albumId);
  const others = albums.filter((a) => a !== album);
  const target = others.find((a) => String(a.id) === toId);
  const count = selected.length;

  const chooseAlbum = (id) => {
    setAlbumId(id);
    setSelected([]);
    setToId('');
    setMessage('');
  };
  const toggle = (url) => setSelected((list) => (list.includes(url) ? list.filter((u) => u !== url) : [...list, url]));
  const remove = () => {
    if (!window.confirm(`Delete ${count} photo(s) from ${album.title}?`)) return;
    run('delete', { albumId, urls: selected }, `Deleted ${count} photo(s).`);
  };

  return (
    <div className="space-y-4">
      <label className="block">
        Album to manage
        <select className={select} value={albumId} disabled={busy} onChange={(e) => chooseAlbum(e.target.value)}>
          <option value="">Choose an album…</option>
          {albums.map((a) => <option key={a.id} value={a.id}>{a.title} ({a.images.length})</option>)}
        </select>
      </label>

      {album && (
        <>
          <p className="text-sm text-neutral-400">Tap photos to select them.</p>
          <div className="grid grid-cols-3 gap-2">
            {album.images.map((image) => {
              const picked = selected.includes(image.url);
              return (
                <button key={image.url} aria-pressed={picked} aria-label={image.title || image.alt || image.url.split('/').pop()} disabled={busy} onClick={() => toggle(image.url)} className={`relative rounded overflow-hidden border-4 ${picked ? 'border-white' : 'border-transparent'}`}>
                  <img src={image.url.replace('/upload/', '/upload/c_fill,w_300,h_300,q_auto/')} alt="" loading="lazy" className="w-full aspect-square object-cover" />
                  {album.thumbnail === image.url && <span className="absolute top-1 left-1 rounded bg-black/70 px-1 text-xs">Cover</span>}
                </button>
              );
            })}
          </div>

          {/* Stays on screen while scrolling a long album. */}
          {count > 0 && (
            <div className="sticky bottom-0 space-y-2 bg-neutral-900 py-3">
              <select className={select} aria-label="Move to album" value={toId} disabled={busy} onChange={(e) => setToId(e.target.value)}>
                <option value="">Move to…</option>
                {others.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
              <div className="flex flex-wrap gap-2">
                <button className={button} disabled={busy || !target} onClick={() => run('move', { albumId, toId, urls: selected }, `Moved ${count} photo(s) to ${target.title}.`)}>Move {count}</button>
                <button className={button} disabled={busy || count !== 1} onClick={() => run('cover', { albumId, url: selected[0] }, 'Cover changed.')}>Make cover</button>
                <button className={`${button} !bg-red-600 !text-white`} disabled={busy} onClick={remove}>Delete {count}</button>
              </div>
              <p className="text-xs text-neutral-400">Delete removes photos from the site. The files stay in Cloudinary.</p>
            </div>
          )}
        </>
      )}

      {busy && <p role="status">Saving…</p>}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
