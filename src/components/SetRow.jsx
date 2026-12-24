import React from 'react';
import { Link } from 'react-router-dom';
import PhotoLink from './PhotoLink';

// One collection or series on an index page: its name and line, then a few of
// its photos in a row of equal height.
export default function SetRow({ set, eager, as: Heading = 'h2' }) {
  const id = `set-${set.slug}`;
  const total = set.hang.reduce((t, p) => t + (p.ratio || 1.5), 0);
  return (
    <section className="set-row" aria-labelledby={id}>
      <div className="set-words">
        <Heading id={id}><Link to={set.path}>{set.title}</Link></Heading>
        {set.intro && <p>{set.intro}</p>}
        <p><Link to={set.path} className="text-link" aria-label={`See all ${set.photos.length} photos in ${set.title}`}>See all {set.photos.length} photos</Link></p>
      </div>
      <ul className="set-photos" style={{ '--total': total.toFixed(3) }}>
        {set.hang.map((photo) => (
          <li key={photo.id} style={{ '--w': ((photo.ratio || 1.5) / total).toFixed(4), '--ratio': photo.ratio || 1.5 }}>
            <PhotoLink photo={photo} to={`${set.path}/${photo.id}`} sizes="(max-width: 700px) 45vw, 28vw" eager={eager} />
          </li>
        ))}
      </ul>
    </section>
  );
}
