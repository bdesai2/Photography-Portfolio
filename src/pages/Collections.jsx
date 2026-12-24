import React from 'react';
import Room from '../components/Room';
import { Footer, Header, paint } from '../components/Wall';
import { PLASTER } from '../data/site';
import { albums } from '../lib/catalog';

export default function Collections() {
  return (
    <>
      <div className="wall" style={paint(PLASTER)}>
        <Header />
        <div className="page-head"><h1>Collections</h1></div>
      </div>
      <main id="main" tabIndex={-1}>
        {albums.map((set, i) => <Room key={set.id} set={set} eager={i === 0} />)}
      </main>
      <div className="wall" style={paint(PLASTER)}><Footer /></div>
    </>
  );
}
