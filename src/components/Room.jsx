import React from 'react';
import { Link } from 'react-router-dom';
import Hang from './Hang';
import { paint } from './Wall';

export default function Room({ set, eager }) {
  return (
    <section className="wall room" style={paint(set.room)} aria-labelledby={`room-${set.slug}`}>
      <div className="room-head">
        <h2 id={`room-${set.slug}`} className="room-title"><Link to={set.path}>{set.title}</Link></h2>
        <Link to={set.path} className="text-link" aria-label={`See all ${set.photos.length} ${set.title} photos`}>See all {set.photos.length} photos</Link>
      </div>
      <Hang set={set} eager={eager} />
    </section>
  );
}
