import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo';
import { paint } from './Wall';
import { parks } from '../lib/catalog';
import { track } from '../lib/analytics';

// A photo whose description names its park would give the answer away.
export const pool = parks.flatMap((park) => park.photos.filter((p) => p.quiz && !p.alt.includes(park.name)).map((photo) => ({ photo, park })));

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// One photo and four parks to choose from. `asked` keeps photos from repeating.
export function newRound(asked = [], random = Math.random) {
  const fresh = pool.filter(({ photo }) => !asked.includes(photo.id));
  const from = fresh.length ? fresh : pool;
  const { photo, park } = from[Math.floor(random() * from.length)];
  const wrong = shuffle(parks.filter((p) => p !== park), random).slice(0, 3);
  return { photo, park, options: shuffle([park, ...wrong], random) };
}

// The first question is always the same, so the built page and the browser agree.
const opener = pool.find(({ photo }) => photo.key === 'DSC00678_mjxadf') || pool[0];
const named = (names) => parks.filter((p) => p !== opener.park && names.includes(p.name));
const FIRST = { ...opener, options: [...named(['Big Bend', 'Biscayne']), opener.park, ...named(['North Cascades'])] };

export default function WhichPark() {
  const [round, setRound] = useState(FIRST);
  const [asked, setAsked] = useState([FIRST.photo.id]);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState({ right: 0, of: 0 });
  const next = useRef(null);
  const title = useRef(null);

  useEffect(() => { if (pick) next.current?.focus({ preventScroll: true }); }, [pick]);

  const answer = (park) => {
    setPick(park);
    setScore({ right: score.right + (park === round.park ? 1 : 0), of: score.of + 1 });
    if (score.of === 0) track('which_park_start');
  };
  const another = () => {
    const r = newRound(asked);
    setAsked([...asked, r.photo.id]);
    setRound(r);
    setPick(null);
    title.current?.focus({ preventScroll: true });
  };
  const { photo, park, options } = round;

  return (
    <section className="wall which" style={paint(photo.room)} aria-labelledby="which-title">
      <div className="which-photo" style={{ '--ratio': photo.ratio }}>
        <Photo key={photo.id} photo={photo} sizes="(max-width: 900px) 100vw, 60vw" />
      </div>
      <div className="which-words">
        <h2 id="which-title" ref={title} tabIndex={-1}>Which park is this?</h2>
        {!pick && (
          <ul>
            {options.map((p) => <li key={p.id}><button type="button" onClick={() => answer(p)}>{p.name}</button></li>)}
          </ul>
        )}
        <div role="status">
          {pick && (
            <>
              <p className="which-answer">{pick === park ? `Yes, ${park.name}.` : `Not ${pick.name}. It's ${park.name}.`}</p>
              <p>{photo.title}. {photo.description}</p>
              <p className="soft">{score.right} right out of {score.of}</p>
            </>
          )}
        </div>
        {pick && (
          <p className="actions">
            <button type="button" className="button" onClick={another} ref={next}>Next photo</button>
            <Link to={park.path} className="text-link">See {park.name}</Link>
          </p>
        )}
      </div>
    </section>
  );
}
