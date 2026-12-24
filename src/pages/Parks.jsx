import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Pair from '../components/Pair';
import ParksMap, { parksTotal } from '../components/ParksMap';
import Photo from '../components/Photo';
import { Footer, Header, paint } from '../components/Wall';
import WhichPark from '../components/WhichPark';
import { PARKS_ROOM, PLASTER } from '../data/site';
import { finishedStates, pairs, parks, parksToGo, states } from '../lib/catalog';

const progress = ({ total, parks: seen, missing }) => {
  if (!total) return null;
  if (!missing.length) return total === 1 ? 'Done' : `All ${total}, done`;
  return missing.length === 1 ? `${seen.length} of ${total}. Only ${missing[0]} left` : `${seen.length} of ${total}`;
};

export default function Parks() {
  const [active, setActive] = useState(null);
  return (
    <>
      <div className="wall" style={paint(PARKS_ROOM)}><Header /></div>
      <main id="main" tabIndex={-1}>
        <div className="wall parks-top" style={paint(PARKS_ROOM)}>
          <div className="page-head">
            <h1>{parks.length} down, {parksTotal - parks.length} to go</h1>
            <p className="lead">I'm out to photograph all {parksTotal} US national parks.{finishedStates.length > 0 && ` ${finishedStates.join(' and ')} ${finishedStates.length > 1 ? 'are' : 'is'} finished.`} Each park has photos and notes for anyone going with a camera.</p>
          </div>
          <div className="map-frame">
            <ParksMap active={active} onActive={setActive} />
            <p className="map-key soft"><span className="key-done" /> Photographed <span className="key-todo" /> Still to go. American Samoa and the Virgin Islands have parks too, just off this map.</p>
          </div>
          <div className="states">
            {states.map((s) => (
              <section key={s.state} aria-label={s.state} style={{ '--n': s.parks.length }}>
                <h2>{s.state}</h2>
                <p className="soft">{progress(s)}</p>
                <ul>
                  {s.parks.map((park) => (
                    <li key={park.id}>
                      <Link to={park.path} onPointerEnter={() => setActive(park.name)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(park.name)} onBlur={() => setActive(null)}>
                        <Photo photo={{ ...park.cover, alt: '' }} sizes="(max-width: 700px) 50vw, 25vw" />
                        <span className="label-title">{park.name}</span>
                        <span className="soft">{park.photos.length} photos</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
        <WhichPark />
        <Pair pair={pairs.haze} />
        <section className="wall to-go" style={paint(PLASTER)} aria-labelledby="to-go-title">
          <h2 id="to-go-title" className="big-title">Still to go</h2>
          <div>
            <p className="to-go-list">{parksToGo.join(', ')}.</p>
            <p>Been to one of these and know where to stand? <Link to="/about?about=park#contact">Tell me which park to shoot next</Link>.</p>
          </div>
        </section>
      </main>
      <div className="wall" style={paint(PLASTER)}><Footer /></div>
    </>
  );
}
