import React from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo';
import { usePhotoNavigate } from '../lib/transition';

// A hung photo that opens in the viewer. A real link, so it can be opened in a
// new tab, copied or followed without JavaScript.
export default function PhotoLink({ photo, to, sizes, eager, label, onSameWall = false }) {
  const go = usePhotoNavigate();
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to, { state: { fromWall: onSameWall } }, { lift: photo.id });
  };
  return (
    <Link to={to} onClick={onClick} data-photo={photo.id} className="photo-link" aria-label={label}>
      <Photo photo={photo} sizes={sizes} eager={eager} />
    </Link>
  );
}
