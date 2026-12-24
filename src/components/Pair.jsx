import React from 'react';
import Photo from './Photo';
import PhotoLink from './PhotoLink';
import { paint } from './Wall';

// Two photos at the same height, and the thing they have in common.
export default function Pair({ pair }) {
  if (!pair) return null;
  const total = pair.photos.reduce((t, p) => t + p.ratio, 0);
  return (
    <section className="wall pair-band" style={paint(pair.photos[0].room)}>
      <div className="pair-photos">
        {pair.photos.map((photo) => (
          <div key={photo.id} style={{ '--w': (photo.ratio / total).toFixed(4) }}>
            {photo.path
              ? <PhotoLink photo={photo} to={photo.path} sizes="(max-width: 700px) 60vw, 60vw" />
              : <Photo photo={photo} sizes="(max-width: 700px) 60vw, 60vw" />}
            <p className="caption">{photo.title}</p>
          </div>
        ))}
      </div>
      <h2 className="pair-line">{pair.line}</h2>
    </section>
  );
}
