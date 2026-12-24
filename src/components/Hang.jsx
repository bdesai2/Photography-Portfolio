import React from 'react';
import PhotoLink from './PhotoLink';

// Photos hung the way a gallery does it: different sizes, one shared centre
// line. On a narrow screen you walk along the wall by swiping.
export default function Hang({ set, eager }) {
  return (
    <ul className="hang" aria-label={`From ${set.title}`}>
      {set.hang.map((photo, i) => (
        <li key={photo.id} className={i % 3 === 0 ? 'large' : ''} style={{ '--ratio': photo.ratio || 1.5 }}>
          <PhotoLink photo={photo} to={`${set.path}/${photo.id}`} sizes="(max-width: 700px) 80vw, 45vw" eager={eager && i === 0} />
          <div className="label">
            {photo.title && <p className="label-title">{photo.title}</p>}
            {photo.description && <p>{photo.description}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
