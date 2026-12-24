import React, { useState } from 'react';
import { sized, srcSet } from '../lib/cloudinary';

// A whole, uncropped photo at the right size for the screen. The space is
// reserved from the known proportions, so nothing jumps while it loads.
export default function Photo({ photo, sizes, eager = false, className = '', style, ...rest }) {
  const [measured, setMeasured] = useState(null);
  const ratio = photo.ratio || measured || 1.5;
  return (
    <img
      {...rest}
      className={`photo ${className}`}
      src={sized(photo.url, 1280)}
      srcSet={srcSet(photo.url)}
      sizes={sizes}
      alt={photo.alt}
      width={1200}
      height={Math.round(1200 / ratio)}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      style={{ '--ratio': ratio, backgroundColor: photo.color || undefined, ...style }}
      onLoad={photo.ratio ? undefined : (e) => setMeasured(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
    />
  );
}
