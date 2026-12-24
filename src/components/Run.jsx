import React, { useRef } from 'react';
import PhotoLink from './PhotoLink';
import { layRows } from '../lib/rows';
import { useWallFollows, wallData } from '../lib/wall';

const SIZES = { solo: '(max-width: 700px) 100vw, 72vw', pair: '(max-width: 700px) 50vw, 45vw', row: '(max-width: 700px) 100vw, 45vw' };

// Every photo in a set, large and in sequence. The wall changes colour as you go.
export default function Run({ set }) {
  const list = useRef(null);
  useWallFollows(list);
  // Signs, cars and drinks get their own smaller row, if there are enough of them.
  const split = !set.series && set.photos.filter((p) => p.aside).length > 1;
  const main = set.photos.filter((p) => !split || !p.aside);
  const aside = split ? set.photos.filter((p) => p.aside) : [];
  return (
    <>
      <ul className="run" ref={list} aria-label={`${set.title} photos`}>
        {layRows(main).map(({ photo, solo, flip, pair, width, gaps }, i) => (
          <li
            key={photo.id} className={[solo && 'solo', flip && 'flip', pair && 'pair'].filter(Boolean).join(' ') || undefined}
            style={{ '--ratio': photo.ratio || 1.5, '--w': width.toFixed(4), '--gaps': gaps }}
            data-wall={wallData(photo.room)}
          >
            <PhotoLink photo={photo} to={`${set.path}/${photo.id}`} sizes={SIZES[solo ? 'solo' : pair ? 'pair' : 'row']} eager={i < 1} onSameWall />
            <Caption photo={photo} set={set} />
          </li>
        ))}
      </ul>
      {aside.length > 0 && (
        <section className="along" aria-labelledby="along-title">
          <h2 id="along-title">Along the way</h2>
          <ul>
            {aside.map((photo) => (
              <li key={photo.id} style={{ '--ratio': photo.ratio || 1.5 }}>
                <PhotoLink photo={photo} to={`${set.path}/${photo.id}`} sizes="(max-width: 700px) 60vw, 25vw" onSameWall />
                <Caption photo={photo} set={set} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Caption({ photo, set }) {
  return (
    <div className="caption">
      {photo.title && <p className="label-title">{photo.title}</p>}
      {photo.description && <p>{photo.description}</p>}
      {set.series && <p className="soft">{photo.home.name || photo.home.title}</p>}
    </div>
  );
}
