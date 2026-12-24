import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import ParksMap, { parksTotal } from '../components/ParksMap';
import Photo from '../components/Photo';
import PhotoLink from '../components/PhotoLink';
import Room from '../components/Room';
import { Footer, Header, paint } from '../components/Wall';
import { HOME_ROOMS, PACKAGES, PARKS_ROOM, PLASTER } from '../data/site';
import { albums, hero, parks, PARKS_PATH } from '../lib/catalog';
import { sized } from '../lib/cloudinary';

const rooms = HOME_ROOMS.map((id) => albums.find((a) => a.id === id)).filter(Boolean);
const others = albums.filter((a) => !rooms.includes(a));

function Hero() {
  const [index, setIndex] = useState(0);
  const slide = hero[index];
  const upcoming = hero[(index + 1) % hero.length];
  const warm = () => { new Image().src = sized(upcoming.url, 1280); };
  const sizes = '(max-width: 900px) 100vw, 60vw';
  return (
    <div className="wall hero" style={paint(slide.room)}>
      <Header />
      <main id="main" tabIndex={-1} className="hero-main">
        <div className="hero-words">
          <h1>Wildlife, wild places and people.</h1>
          <p className="lead">Photographs by Bhargav Desai. Based in Wylie, Texas, and available for portraits, families and events.</p>
          <div className="actions">
            <Link className="button" to="/book">Book a session</Link>
            <Link className="text-link" to="/albums">See the collections</Link>
          </div>
        </div>
        <figure className="hero-photo" style={{ '--ratio': slide.ratio }}>
          {slide.path
            ? <PhotoLink key={slide.id} photo={slide} to={slide.path} sizes={sizes} eager />
            : <Photo key={slide.id} photo={slide} sizes={sizes} eager />}
          <figcaption className="label" aria-live="polite">
            <div>
              <p className="label-title">{slide.title}</p>
              <p>{slide.description}</p>
              {slide.place && <p className="soft">{slide.place}</p>}
            </div>
            <button type="button" className="next-photo" onPointerEnter={warm} onFocus={warm} onClick={() => setIndex((index + 1) % hero.length)}>Next photo</button>
          </figcaption>
        </figure>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      {rooms[0] && <Room set={rooms[0]} />}

      <section className="wall parks-band" style={paint(PARKS_ROOM)} aria-labelledby="parks-title">
        <div className="parks-words">
          <h2 id="parks-title" className="room-title"><Link to={PARKS_PATH}>{parks.length} of {parksTotal} national parks</Link></h2>
          <p className="lead">I'm working through all of them, one trip at a time. Every park here has photos and notes on where and when to shoot.</p>
          <Link to={PARKS_PATH} className="text-link">See every park so far</Link>
        </div>
        <ParksMap />
      </section>

      {rooms[1] && <Room set={rooms[1]} />}

      <section className="wall book-band" style={paint(PLASTER)} aria-labelledby="book-title">
        <h2 id="book-title" className="room-title">Book a session</h2>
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
      </section>

      {rooms.slice(2).map((set) => <Room key={set.id} set={set} />)}

      <nav className="swatches" aria-label="More collections">
        {others.map((set) => (
          <Link key={set.id} to={set.path} className="wall" style={paint(set.room)}>
            <Photo photo={{ ...set.hang[0], alt: '' }} sizes="20vw" />
            <span>{set.title}</span><span className="swatch-count">{set.photos.length} photos</span>
          </Link>
        ))}
      </nav>

      <div className="wall" style={paint(PLASTER)}>
        <section className="contact-band" id="contact" aria-labelledby="contact-title">
          <div>
            <h2 id="contact-title" className="room-title">Get in touch</h2>
            <p className="lead">Tell me about the session you have in mind, or ask about a photo.</p>
          </div>
          <ContactForm />
        </section>
        <Footer />
      </div>
    </>
  );
}
