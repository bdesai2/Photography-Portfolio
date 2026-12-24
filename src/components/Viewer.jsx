import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Photo from './Photo';
import { paint } from './Wall';
import { slugify } from '../lib/catalog';
import { sized, webCopy } from '../lib/cloudinary';
import { thumb, usePhotoNavigate } from '../lib/transition';
import { track } from '../lib/analytics';
import { SITE_URL } from '../data/site';

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" /></svg>;

export default function Viewer({ set, photo }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const [bare, setBare] = useState(false);
  const [note, setNote] = useState('');
  const go = usePhotoNavigate();
  const { state } = useLocation();

  const { photos } = set;
  const index = photos.indexOf(photo);
  const previous = photos[(index - 1 + photos.length) % photos.length];
  const next = photos[(index + 1) % photos.length];
  const pathTo = (p) => `${set.path}/${p.id}`;

  // The page's HTML has the dialog open so it works before JavaScript. Reopening
  // it as a modal adds the focus trap and hides the wall from screen readers.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el.showModal) return undefined;
    el.removeAttribute('open');
    el.showModal();
    el.focus(); // keyboard keys work at once, without a ring around the close link
    return () => el.close();
  }, []);

  const latest = useRef(photo.id);
  useEffect(() => { latest.current = photo.id; setNote(''); }, [photo.id]);
  useEffect(() => () => { thumb(latest.current)?.closest('a')?.focus({ preventScroll: true }); }, []);

  useEffect(() => {
    [previous, next].forEach((p) => { new Image().src = sized(p.url, 1280); });
  }, [previous, next]);

  const close = useCallback(() => {
    if (state?.fromWall) go(-1, undefined, { land: photo.id });
    else go(set.path, { replace: true }, { land: photo.id });
  }, [go, photo.id, set.path, state]);

  const show = useCallback((p) => go(`${set.path}/${p.id}`, { replace: true, state }), [go, set.path, state]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') show(next);
    if (e.key === 'ArrowLeft') show(previous);
  };
  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start || e.changedTouches.length > 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(dx < 0 ? next : previous);
  };

  const share = async () => {
    const url = `${SITE_URL}${pathTo(photo)}`;
    track('share', { item_id: photo.id });
    try {
      if (navigator.share) { await navigator.share({ title: photo.title || set.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setNote('Link copied.');
    } catch (err) {
      if (err.name !== 'AbortError') setNote(`Couldn't copy. The link is ${url}`);
    }
  };

  const step = (p) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(p);
  };
  const where = set.park ? `${set.title}, ${set.state}` : set.title;

  return (
    <dialog
      open ref={dialog} tabIndex={-1} className={`wall viewer ${bare ? 'is-bare' : ''}`} style={paint(set.room)}
      aria-label={photo.title || `${set.title}, photo ${index + 1}`}
      onCancel={(e) => { e.preventDefault(); if (bare) setBare(false); else close(); }}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
      onTouchEnd={onTouchEnd}
    >
      <div className="viewer-bar">
        <p aria-live="polite">{index + 1} of {photos.length}<span className="sr-only">: {photo.title || photo.alt}</span></p>
        <Link className="viewer-close" to={set.path} replace onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); close(); } }}>
          Back to {set.park ? set.name : set.title}<Icon d="M5 5l14 14M19 5L5 19" />
        </Link>
      </div>

      <div className="viewer-stage">
        <button type="button" className="viewer-photo" onClick={() => setBare(!bare)} aria-label={bare ? 'Show the label' : 'View larger'} style={{ '--ratio': photo.ratio || 1.5 }}>
          <Photo key={photo.id} photo={photo} sizes={bare ? '100vw' : '(max-width: 900px) 100vw, 72vw'} eager style={{ viewTransitionName: 'photo' }} />
        </button>
      </div>

      <div className="viewer-label">
        {photo.title ? <h2>{photo.title}</h2> : <h2>{set.park ? set.name : set.title}</h2>}
        {photo.description && <p>{photo.description}</p>}
        {!photo.title && photo.alt && <p>{photo.alt}</p>}
        <p className="soft">{where}</p>
        <ul className="viewer-actions">
          <li><Link to={`/about?photo=${photo.id}#contact`}>Ask about this photo</Link></li>
          <li><button type="button" onClick={share}>Share</button></li>
          <li><a href={webCopy(photo.url, `photofy-me-${slugify(photo.title || `${set.title} ${index + 1}`)}`)} onClick={() => track('file_download', { item_id: photo.id })}>Download web-size copy</a></li>
        </ul>
        <p className="note" role="status">{note}</p>
      </div>

      <nav className="viewer-steps" aria-label="Photos">
        <Link to={pathTo(previous)} replace onClick={step(previous)} aria-label="Previous photo"><Icon d="M15 5l-7 7 7 7" /></Link>
        <Link to={pathTo(next)} replace onClick={step(next)} aria-label="Next photo"><Icon d="M9 5l7 7-7 7" /></Link>
      </nav>
    </dialog>
  );
}
