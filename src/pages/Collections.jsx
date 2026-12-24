import React from 'react';
import { Link } from 'react-router-dom';
import ColourStrip from '../components/ColourStrip';
import Pair from '../components/Pair';
import SetRow from '../components/SetRow';
import { Footer, Header, paint } from '../components/Wall';
import { PLASTER } from '../data/site';
import { albums, allPhotos, pairs, series } from '../lib/catalog';

export default function Collections() {
  return (
    <>
      <div className="wall" style={paint(PLASTER)}>
        <Header />
      </div>
      <main id="main" tabIndex={-1}>
        <div className="wall" style={paint(PLASTER)}>
          <div className="page-head">
            <h1>Collections</h1>
            <p className="lead">Sorted by what's in the photo. Below them are <a href="#series">the series</a>, sorted by what the photos have in common.</p>
          </div>
          <div className="set-rows">{albums.map((set, i) => <SetRow key={set.id} set={set} eager={i === 0} />)}</div>
        </div>
        <Pair pair={pairs.boats} />
        <div className="wall" style={paint(PLASTER)}>
          <section id="series" aria-labelledby="series-title" className="series-list">
            <div className="page-head"><h2 id="series-title" className="big-title">Series</h2></div>
            <div className="set-rows">{series.map((set) => <SetRow key={set.slug} set={set} as="h3" />)}</div>
          </section>
          <section className="spectrum-band" aria-labelledby="spectrum-title">
            <h2 id="spectrum-title"><Link to="/photos">All {allPhotos.length} photos, by color</Link></h2>
            <ColourStrip />
          </section>
        </div>
      </main>
      <div className="wall" style={paint(PLASTER)}><Footer /></div>
    </>
  );
}
