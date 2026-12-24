import React from 'react';
import { Link } from 'react-router-dom';
import ColourStrip from '../components/ColourStrip';
import Pair from '../components/Pair';
import ParksMap, { parksTotal } from '../components/ParksMap';
import Photo from '../components/Photo';
import PhotoLink from '../components/PhotoLink';
import SetRow from '../components/SetRow';
import { Footer, Header, paint } from '../components/Wall';
import { EMAIL, PACKAGES, PARKS_ROOM, PLASTER, PORTRAIT_URL } from '../data/site';
import { albums, allPhotos, finishedStates, hero, newest, pairs, parks, PARKS_PATH, series } from '../lib/catalog';
import { sized, srcSet } from '../lib/cloudinary';

const people = [...(albums.find((a) => a.book === 'portrait')?.hang || []).slice(0, 1), ...(albums.find((a) => a.book === 'event')?.hang || []).slice(0, 1)];
const peopleRatio = people.reduce((t, p) => t + p.ratio, 0);

export default function Home() {
  return (
    <>
      <div className="wall" style={paint(hero.room)}><Header /></div>
      <main id="main" tabIndex={-1}>
        <section className="wall hero" style={paint(hero.room)} aria-label="Introduction">
          <PhotoLink photo={hero} to={hero.path} sizes="(max-width: 700px) 190vw, 100vw" eager />
          <h1>Wildlife, wild places <br className="wide-break" />and people.</h1>
          <div className="hero-words">
            <p className="lead">Photographs by Bhargav Desai, who also shoots portraits, families and events around Dallas-Fort Worth.</p>
            <div className="actions">
              <Link className="button" to="/book">Book a session</Link>
              <Link className="text-link" to="/albums">See the photos</Link>
            </div>
          </div>
        </section>

        <Pair pair={pairs.blackAndWhite} />

        <section className="wall series-list" style={paint(PLASTER)} aria-labelledby="series-title">
          <div className="page-head">
            <h2 id="series-title" className="big-title">Pick a thread and follow it</h2>
            <p className="lead">Each series cuts across the parks and the collections.</p>
          </div>
          <div className="set-rows">{series.slice(0, 4).map((set) => <SetRow key={set.slug} set={set} as="h3" />)}</div>
          <p className="after-rows"><Link to="/albums#series" className="text-link">See all {series.length} series</Link></p>
        </section>

        <section className="wall parks-band" style={paint(PARKS_ROOM)} aria-labelledby="parks-title">
          <div className="parks-words">
            <h2 id="parks-title" className="big-title"><Link to={PARKS_PATH}>{parks.length} of {parksTotal} national parks</Link></h2>
            <p className="lead">I'm working through all of them, one trip at a time.{finishedStates.length > 0 && ` ${finishedStates.join(' and ')} ${finishedStates.length > 1 ? 'are' : 'is'} finished.`} Every park here has photos and notes on where and when to shoot.</p>
            <p><Link to={PARKS_PATH} className="text-link">See the parks, and guess one from a photo</Link></p>
          </div>
          <ParksMap />
        </section>

        <section className="wall book-band" style={paint(people.at(-1)?.room || PLASTER)} aria-labelledby="book-title">
          <div className="book-photos">
            {people.map((photo) => (
              <div key={photo.id} style={{ '--w': (photo.ratio / peopleRatio).toFixed(4) }}>
                <PhotoLink photo={photo} to={photo.path} sizes="(max-width: 900px) 40vw, 28vw" />
              </div>
            ))}
          </div>
          <div className="book-words">
            <h2 id="book-title" className="big-title">Book a session</h2>
            <p className="lead">Every booking starts with a 30-minute consultation. We work out the date and the details there.</p>
            <ul className="price-list">
              {PACKAGES.map((p) => (
                <li key={p.id}>
                  <Link to={`/book#${p.id}`}>
                    <span className="price-name">{p.name}</span>
                    <span className="soft">{p.unit}</span>
                    <span className="price">from ${p.price}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Pair pair={pairs.seaLions} />

        <div className="wall" style={paint(PLASTER)}>
          <nav className="swatch-wrap" aria-labelledby="collections-title">
            <h2 id="collections-title" className="big-title"><Link to="/albums">Collections</Link></h2>
            <ul className="swatches">
              {albums.map((set) => (
                <li key={set.id}>
                  <Link to={set.path} className="wall" style={paint(set.hang[0].room)}>
                    <Photo photo={{ ...set.hang[0], alt: '' }} sizes="(max-width: 700px) 45vw, 22vw" />
                    <span>{set.title}</span><span className="swatch-count">{set.photos.length} photos</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section className="spectrum-band" aria-labelledby="spectrum-title">
            <h2 id="spectrum-title"><Link to="/photos">All {allPhotos.length} photos, by color</Link></h2>
            <ColourStrip />
            {newest[0]?.title && <p>Newest on the site: <Link to={newest[0].path}>{newest[0].title}</Link>. <Link to="/photos?order=newest">See the latest first</Link></p>}
          </section>

          <section className="hello" id="contact" aria-labelledby="contact-title">
            <img className="photo" src={sized(PORTRAIT_URL, 800)} srcSet={srcSet(PORTRAIT_URL)} sizes="(max-width: 700px) 100vw, 30vw" width="1200" height="1200" loading="lazy" alt="Bhargav Desai in sunglasses, gesturing at the canyon walls behind him while wading a river." />
            <div>
              <h2 id="contact-title" className="big-title">I'm Bhargav</h2>
              <p className="lead">I'm based in Wylie, Texas. Tell me about the session you have in mind, or ask me about a photo.</p>
              <p className="actions">
                <Link className="button" to="/about#contact">Send a message</Link>
                <a className="text-link" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
            </div>
          </section>
        </div>
      </main>
      <div className="wall" style={paint(PLASTER)}><Footer /></div>
    </>
  );
}
