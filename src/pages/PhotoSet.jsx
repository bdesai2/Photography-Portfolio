import React from 'react';
import { Link, useParams } from 'react-router-dom';
import ParkGuide from '../components/ParkGuide';
import Photo from '../components/Photo';
import Run from '../components/Run';
import Viewer from '../components/Viewer';
import Wall, { paint } from '../components/Wall';
import { PACKAGES } from '../data/site';
import { PARKS_PATH, states } from '../lib/catalog';
import NotFound from './NotFound';

const word = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || n;

// Where this park stands in its state: "One of five national parks in Utah. All five are here."
function StateLine({ park }) {
  const s = states.find((x) => x.parks.includes(park));
  if (!s?.total) return <>{park.state}. </>;
  if (s.total === 1) return <>{park.state}. </>;
  return (
    <>
      One of {word(s.total)} national parks in {s.state}. {s.missing.length
        ? <><Link to={PARKS_PATH}>{word(s.parks.length)[0].toUpperCase() + String(word(s.parks.length)).slice(1)} photographed</Link>, {word(s.missing.length)} to go. </>
        : <><Link to={PARKS_PATH}>All {word(s.total)} are here</Link>. </>}
    </>
  );
}

// One collection, series or park, with the viewer on top when a photo is open.
export default function PhotoSet({ set, next }) {
  const { photoId } = useParams();
  const open = photoId ? set.photos.find((p) => p.id === photoId) : null;
  if (photoId && !open) return <NotFound />;
  const pkg = PACKAGES.find((p) => p.id === set.book);
  return (
    <>
      <Wall
        room={set.photos[0].room} className="set-page"
        after={(
          <nav className="next-sets" aria-label={set.park ? 'Nearest parks' : 'Next'}>
            <p className="label-title">{set.park ? 'Nearest parks, by the map' : `Next ${set.series ? 'series' : 'collection'}`}</p>
            <ul>
              {next.map((s) => {
                const face = s.hang?.[0] || s.cover;
                return (
                <li key={s.path}>
                  <Link to={s.path} className="wall next-set" style={paint(face.room)}>
                    <Photo photo={{ ...face, alt: '' }} sizes={next.length > 1 ? '(max-width: 700px) 100vw, 33vw' : '(max-width: 700px) 100vw, 40vw'} />
                    <span className="next-title">{s.name || s.title}</span>
                    {s.park && <span className="soft">{s.state}</span>}
                    {s.intro && <span>{s.intro}</span>}
                  </Link>
                </li>
                );
              })}
            </ul>
          </nav>
        )}
      >
        <div className="page-head">
          <h1>{set.title}</h1>
          <p className="lead">{set.park && <StateLine park={set} />}{set.intro ? `${set.intro} ` : ''}{!set.series && `${set.photos.length} photos.`}</p>
        </div>
        <Run set={set} />
        {set.outro && <p className="outro">{set.outro}</p>}
        {set.park && <ParkGuide park={set} />}
        {pkg && (
          <p className="set-book">{pkg.id === 'event' ? 'I photograph concerts, parties and corporate events.' : 'I photograph people around Dallas-Fort Worth.'} {pkg.id === 'event' ? 'Coverage starts' : 'Sessions start'} at ${pkg.price}. <Link to={`/book#${pkg.id}`}>See what's included</Link></p>
        )}
      </Wall>
      {open && <Viewer set={set} photo={open} />}
    </>
  );
}
