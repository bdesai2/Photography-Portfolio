import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import { parksTotal } from '../components/ParksMap';
import Wall from '../components/Wall';
import { EMAIL, PLASTER, PORTRAIT_URL } from '../data/site';
import { sized, srcSet } from '../lib/cloudinary';
import { parks, PARKS_PATH } from '../lib/catalog';

export default function About() {
  const { search } = useLocation();
  // Read after loading: the built page doesn't know which photo was asked about.
  const [photoId, setPhotoId] = useState(null);
  useEffect(() => { setPhotoId(new URLSearchParams(search).get('photo')); }, [search]);
  return (
    <Wall room={PLASTER}>
      <section className="about">
        <img className="photo" src={sized(PORTRAIT_URL, 960)} srcSet={srcSet(PORTRAIT_URL)} sizes="(max-width: 900px) 100vw, 40vw" width="1200" height="1200" alt="Bhargav Desai in sunglasses, gesturing at the canyon walls behind him while wading a river." fetchPriority="high" />
        <div>
          <h1>Bhargav Desai</h1>
          <p className="lead">I photograph wildlife, landscapes and people from Wylie, Texas.</p>
          <p>My long-running project is the <Link to={PARKS_PATH}>US national parks</Link>: {parks.length} of {parksTotal} so far. Closer to home I shoot portraits, families, concerts and events around Dallas-Fort Worth, and teach one-on-one.</p>
          <Link className="button" to="/book">Book a session</Link>
        </div>
      </section>
      <section className="contact-band" id="contact" aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title" className="room-title">Get in touch</h2>
          <p className="lead">Use the form, or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
        <ContactForm key={photoId} photoId={photoId} />
      </section>
    </Wall>
  );
}
