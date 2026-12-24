import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import { parksTotal } from '../components/ParksMap';
import SetRow from '../components/SetRow';
import Wall from '../components/Wall';
import { EMAIL, PLASTER, PORTRAIT_URL } from '../data/site';
import { sized, srcSet } from '../lib/cloudinary';
import { finishedStates, parks, PARKS_PATH, series } from '../lib/catalog';

export default function About() {
  const { search } = useLocation();
  // Read after loading: the built page doesn't know what was asked about.
  const [asked, setAsked] = useState({});
  useEffect(() => { setAsked(Object.fromEntries(new URLSearchParams(search))); }, [search]);
  return (
    <Wall room={PLASTER}>
      <section className="about">
        <img className="photo" src={sized(PORTRAIT_URL, 800)} srcSet={srcSet(PORTRAIT_URL)} sizes="(max-width: 900px) 100vw, 40vw" width="1200" height="1200" alt="Bhargav Desai in sunglasses, gesturing at the canyon walls behind him while wading a river." fetchPriority="high" />
        <div>
          <h1>Bhargav Desai</h1>
          <p className="lead">I photograph wildlife, landscapes and people from Wylie, Texas.</p>
          <p>My long-running project is the <Link to={PARKS_PATH}>US national parks</Link>: {parks.length} of {parksTotal} so far{finishedStates.length > 0 && `, with every park in ${finishedStates.join(' and ')} done`}. Closer to home I shoot portraits, families, concerts and events around Dallas-Fort Worth, and teach one-on-one.</p>
          <p className="actions"><Link className="button" to="/book">Book a session</Link><a className="text-link" href="#contact">Send a message</a></p>
        </div>
      </section>
      <section className="about-start" aria-labelledby="start-title">
        <h2 id="start-title" className="sr-only">Where to start looking</h2>
        <div className="set-rows">{[series[0], series[2]].filter(Boolean).map((set) => <SetRow key={set.slug} set={set} as="h3" />)}</div>
      </section>
      <section className="contact-band" id="contact" aria-labelledby="contact-title">
        <div>
          <h2 id="contact-title" className="big-title">Get in touch</h2>
          <p className="lead">Use the form, or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
        <ContactForm key={`${asked.photo}${asked.about}`} photoId={asked.photo} about={asked.about} />
      </section>
    </Wall>
  );
}
