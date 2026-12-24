import React from 'react';
import { Link, useParams } from 'react-router-dom';
import ParkGuide from '../components/ParkGuide';
import PhotoLink from '../components/PhotoLink';
import Viewer from '../components/Viewer';
import Wall, { paint } from '../components/Wall';
import { PACKAGES } from '../data/site';
import NotFound from './NotFound';

// One collection or one park, with the viewer on top when a photo is open.
export default function PhotoSet({ set, next }) {
  const { photoId } = useParams();
  const open = photoId ? set.photos.find((p) => p.id === photoId) : null;
  if (photoId && !open) return <NotFound />;
  const pkg = PACKAGES.find((p) => p.id === set.book);
  return (
    <>
      <Wall
        room={set.room}
        after={(
          <Link to={next.path} className={`wall next-room ${set.park ? 'is-park' : ''}`} style={paint(next.room)}>
            <span className="soft">Next {set.park ? 'park' : 'collection'}</span>
            <span className="room-title">{set.park ? next.name : next.title}</span>
          </Link>
        )}
      >
        <div className="page-head">
          <h1>{set.title}</h1>
          <p className="lead">{set.park ? `${set.state}. ${set.photos.length} photos.` : `${set.photos.length} photos`}</p>
        </div>
        <ul className="salon" aria-label={`${set.title} photos`}>
          {set.photos.map((photo, i) => (
            <li key={photo.id} style={{ '--ratio': photo.ratio || 1.5 }}>
              <PhotoLink photo={photo} to={`${set.path}/${photo.id}`} sizes="(max-width: 700px) 100vw, 45vw" eager={i < 2} onSameWall />
              {photo.title && <p className="label-title">{photo.title}</p>}
            </li>
          ))}
        </ul>
        {set.park && <ParkGuide park={set} />}
        {pkg && (
          <p className="set-book lead">{pkg.id === 'event' ? 'Event coverage starts' : 'Portrait sessions start'} at ${pkg.price}. <Link to={`/book#${pkg.id}`}>See what's included</Link></p>
        )}
      </Wall>
      {open && <Viewer set={set} photo={open} />}
    </>
  );
}
