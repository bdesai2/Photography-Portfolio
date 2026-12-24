import React, { useEffect, useState } from 'react';
import ManagePhotos from '../components/ManagePhotos';
import { rawAlbums as albums } from '../lib/catalog';

const API = '/.netlify/functions/admin';
const PASS_KEY = 'photofy_admin_pass';
const DRAFT_KEY = 'photofy_admin_drafts';
const MAX_SIDE = 3000;

async function call(passphrase, action, payload = {}) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-passphrase': encodeURIComponent(passphrase) },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

// Shrink on the device: faster on mobile data and under Cloudinary's size limit.
// Re-encoding also drops EXIF metadata, including GPS location.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const src = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(src);
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not process photo'))), 'image/jpeg', 0.9);
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      reject(new Error('This browser cannot read that file'));
    };
    img.src = src;
  });
}

// With a publicId the file replaces that photo in Cloudinary instead of becoming a new one.
async function upload(passphrase, file, publicId) {
  const blob = await shrink(file);
  const { uploadUrl, fields } = await call(passphrase, 'sign', { publicId });
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  form.append('file', blob, 'photo.jpg');
  const res = await fetch(uploadUrl, { method: 'POST', body: form });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message || 'Upload failed');
  return { url: data.secure_url, width: data.width, height: data.height };
}

// The build renders this page too, where there is no browser storage.
const stored = (key) => (typeof sessionStorage === 'undefined' ? '' : sessionStorage.getItem(key) || '');

function loadDrafts() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY)) || [];
  } catch {
    return [];
  }
}

export default function Admin() {
  const [passphrase, setPassphrase] = useState(() => stored(PASS_KEY));
  const [signedIn, setSignedIn] = useState(() => !!stored(PASS_KEY));
  const [albumId, setAlbumId] = useState(''); // no default: must be chosen
  const album = albums.find((a) => String(a.id) === albumId);
  const [photos, setPhotos] = useState(loadDrafts); // uploaded, not yet published
  const [busy, setBusy] = useState('');
  const [tab, setTab] = useState('add');
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(photos));
  }, [photos]);

  const update = (url, changes) => setPhotos((list) => list.map((p) => (p.url === url ? { ...p, ...changes } : p)));

  const signIn = async (e) => {
    e.preventDefault();
    setMessage('');
    setBusy('Signing in…');
    try {
      await call(passphrase, 'login');
      sessionStorage.setItem(PASS_KEY, passphrase);
      setSignedIn(true);
    } catch (err) {
      setMessage(err.message);
    }
    setBusy('');
  };

  const writeCaption = async (url) => {
    update(url, { error: '' });
    try {
      const caption = await call(passphrase, 'caption', { url });
      update(url, { ...caption, tags: caption.tags.join(', ') });
    } catch (err) {
      update(url, { error: `No caption: ${err.message}` });
    }
  };

  const addFiles = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    setMessage('');
    const failed = [];
    for (let i = 0; i < files.length; i += 1) {
      setBusy(`Photo ${i + 1} of ${files.length}…`);
      try {
        const { url, width, height } = await upload(passphrase, files[i]);
        setPhotos((list) => [...list, { url, width, height, title: '', description: '', tags: '', alt: '' }]);
        await writeCaption(url);
      } catch (err) {
        failed.push(`${files[i].name}: ${err.message}`);
      }
    }
    setMessage(failed.join('\n'));
    setBusy('');
  };

  const retry = async (url) => {
    setBusy('Writing caption…');
    await writeCaption(url);
    setBusy('');
  };

  const publish = async () => {
    setMessage('');
    setBusy('Publishing…');
    try {
      const images = photos.map(({ url, width, height, title, description, tags, alt }) => ({
        url, width, height, title, description, alt, tags: tags.split(','),
      }));
      const result = await call(passphrase, 'publish', { albumId, images });
      setPhotos([]);
      setMessage(`Added ${result.added} photo(s) to ${result.album}. The site updates in a few minutes.`);
    } catch (err) {
      setMessage(err.message);
    }
    setBusy('');
  };

  const signOut = () => {
    sessionStorage.removeItem(PASS_KEY);
    setPassphrase('');
    setSignedIn(false);
  };

  return (
    <main id="main" className="admin">
      <h1>Photo admin</h1>

      {!signedIn ? (
        <form onSubmit={signIn}>
          <input type="password" aria-label="Passphrase" placeholder="Passphrase" autoComplete="current-password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} />
          <button className="button" disabled={!passphrase || !!busy}>Sign in</button>
        </form>
      ) : (
        <>
          <div className="admin-tabs">
            {[['add', 'Add photos'], ['manage', 'Manage']].map(([key, label]) => (
              <button key={key} aria-pressed={tab === key} disabled={!!busy} onClick={() => { setTab(key); setMessage(''); }}>{label}</button>
            ))}
          </div>

          {tab === 'manage' ? (
            <ManagePhotos api={(action, payload) => call(passphrase, action, payload)} onUpload={(file, publicId) => upload(passphrase, file, publicId)} />
          ) : (
          <>
          <label>
            Album
            <select value={albumId} onChange={(e) => setAlbumId(e.target.value)}>
              <option value="">Choose an album…</option>
              {albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
          </label>

          <label>
            Photos
            <input type="file" accept="image/*" multiple disabled={!!busy} onChange={addFiles} />
          </label>

          {photos.map((photo) => (
            <div key={photo.url} className="admin-draft">
              <img src={photo.url.replace('/upload/', '/upload/c_limit,w_600,q_auto/')} alt={photo.alt || 'Uploaded preview'} />
              {['title', 'description', 'tags', 'alt'].map((field) => (
                <textarea key={field} rows={field === 'title' || field === 'tags' ? 1 : 3} aria-label={field} placeholder={field === 'tags' ? 'tags, comma separated' : field} value={photo[field]} onChange={(e) => update(photo.url, { [field]: e.target.value })} />
              ))}
              {photo.error && <p className="field-error">{photo.error}</p>}
              <div className="admin-row">
                <button disabled={!!busy} onClick={() => retry(photo.url)}>Rewrite caption</button>
                <button disabled={!!busy} onClick={() => setPhotos((list) => list.filter((p) => p.url !== photo.url))}>Remove</button>
              </div>
            </div>
          ))}

          {photos.length > 0 && (
            <button className="button" disabled={!!busy || !album} onClick={publish}>
              {album ? `Publish ${photos.length} photo(s) to ${album.title}` : 'Choose an album to publish'}
            </button>
          )}
          </>
          )}
          <button className="plain" onClick={signOut}>Sign out</button>
        </>
      )}

      {busy && <p role="status">{busy}</p>}
      {message && <p role="alert" className="note">{message}</p>}
    </main>
  );
}
