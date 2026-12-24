import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PhotoLink from '../components/PhotoLink';
import Wall from '../components/Wall';
import { PLASTER } from '../data/site';
import { allPhotos, byColour, newest, TOPICS } from '../lib/catalog';

const topics = Object.entries(TOPICS).filter(([key]) => allPhotos.filter((p) => p.topics.includes(key)).length > 2);

// Every photo on one page. The choice is kept in the address, so it survives
// opening a photo and coming back, and can be shared.
export default function AllPhotos() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const wall = useRef(null);
  // The built page shows everything by colour; the address is read once loaded.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(true), []);
  const show = loaded && TOPICS[params.get('show')] ? params.get('show') : null;
  const order = loaded && params.get('order') === 'newest' ? 'newest' : 'color';
  const photos = useMemo(() => (order === 'newest' ? newest : byColour).filter((p) => !show || p.topics.includes(show)), [order, show]);

  const change = (next) => {
    const wanted = { show, order, ...next };
    setParams(Object.fromEntries(Object.entries(wanted).filter(([k, v]) => v && !(k === 'order' && v === 'color'))), { replace: true });
  };
  const chip = (label, on, next) => <button key={label} type="button" aria-pressed={on} onClick={() => change(next)}>{label}</button>;

  // Pointing at a photo paints the wall its colour.
  const repaint = (room) => {
    const el = wall.current?.closest('.wall');
    el?.style.setProperty('--wall', room.wall);
    el?.style.setProperty('--ink', room.ink);
  };

  return (
    <Wall room={PLASTER} className="all-photos">
      <div className="page-head" ref={wall}>
        <h1>All photos</h1>
        <p className="lead">Everything on the site, sorted by color. Or pick what you want to see.</p>
      </div>
      <div className="filters">
        <div role="group" aria-label="Show">
          {chip('Everything', !show, { show: null })}
          {topics.map(([key, { label }]) => chip(label, show === key, { show: key }))}
        </div>
        <div role="group" aria-label="Order">
          {chip('By color', order === 'color', { order: 'color' })}
          {chip('Newest first', order === 'newest', { order: 'newest' })}
          <button type="button" onClick={() => navigate(photos[Math.floor(Math.random() * photos.length)].path)}>Surprise me</button>
        </div>
        <p role="status">{photos.length} photos</p>
      </div>
      <ul className="tiles" aria-label="Photos" onPointerLeave={() => repaint(PLASTER)}>
        {photos.map((photo, i) => (
          <li key={photo.id} style={{ '--ratio': photo.ratio || 1.5 }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') repaint(photo.room); }}>
            <PhotoLink photo={photo} to={photo.path} sizes="(max-width: 700px) 45vw, 18vw" eager={i < 6} />
          </li>
        ))}
      </ul>
    </Wall>
  );
}
