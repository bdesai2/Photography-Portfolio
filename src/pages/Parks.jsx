import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ParksMap, { parksTotal } from '../components/ParksMap';
import Photo from '../components/Photo';
import Wall from '../components/Wall';
import { PARKS_ROOM } from '../data/site';
import { parks } from '../lib/catalog';

export default function Parks() {
  const [active, setActive] = useState(null);
  return (
    <Wall room={PARKS_ROOM}>
      <div className="page-head">
        <h1>US National Parks</h1>
        <p className="lead">I'm out to photograph all {parksTotal}. So far I've done {parks.length}.</p>
      </div>
      <div className="map-frame">
        <ParksMap active={active} onActive={setActive} />
        <p className="map-key soft"><span className="key-done" /> Photographed <span className="key-todo" /> Still to go. American Samoa and the Virgin Islands have parks too, just off this map.</p>
      </div>
      <ul className="park-list">
        {parks.map((park) => (
          <li key={park.id} className={active === park.name ? 'is-active' : ''}>
            <Link to={park.path} onPointerEnter={() => setActive(park.name)} onPointerLeave={() => setActive(null)} onFocus={() => setActive(park.name)} onBlur={() => setActive(null)}>
              <Photo photo={{ ...park.cover, alt: '' }} sizes="(max-width: 700px) 50vw, 25vw" />
              <span className="label-title">{park.name}</span>
              <span className="soft">{park.state}, {park.photos.length} photos</span>
            </Link>
          </li>
        ))}
      </ul>
    </Wall>
  );
}
