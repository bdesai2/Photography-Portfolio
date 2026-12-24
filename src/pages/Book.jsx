import React from 'react';
import { Link } from 'react-router-dom';
import BookButton from '../components/BookButton';
import ContactForm from '../components/ContactForm';
import PhotoLink from '../components/PhotoLink';
import { Footer, Header, paint } from '../components/Wall';
import { FAQ, PACKAGES, PLASTER } from '../data/site';
import { albums } from '../lib/catalog';

const lead = albums.find((a) => a.book === 'portrait')?.hang[0];

export default function Book() {
  const room = lead?.room || PLASTER;
  return (
    <>
      <div className="wall" style={paint(room)}><Header /></div>
      <main id="main" tabIndex={-1} className="book">
        <div className="wall book-top" style={paint(room)}>
          <div>
            <h1>Book a session</h1>
            <p className="lead">Portraits, families and events across Dallas-Fort Worth, and one-on-one camera lessons.</p>
            <ol className="steps">
              <li><strong>Pick a 30-minute consultation.</strong> Choose a package below, then a time that suits you.</li>
              <li><strong>We plan it.</strong> The session date, the place and what you want from the photos.</li>
              <li><strong>I shoot, then edit.</strong> Portraits and families are ready within a week, events within two.</li>
              <li><strong>You download.</strong> Your photos arrive in a private online gallery.</li>
            </ol>
          </div>
          {lead && <PhotoLink photo={lead} to={lead.path} sizes="(max-width: 900px) 100vw, 40vw" eager />}
        </div>
        <div className="wall" style={paint(PLASTER)}>
          <ul className="packages">
            {PACKAGES.map((p) => {
              const album = albums.find((a) => a.book === p.id);
              const total = album?.hang.reduce((t, x) => t + x.ratio, 0);
              return (
                <li key={p.id} id={p.id}>
                  <div>
                    <h2>{p.name}</h2>
                    <p className="package-price">from ${p.price} <span className="soft">{p.unit}</span></p>
                    <BookButton pkg={p} />
                  </div>
                  <ul className="includes">{p.includes.map((line) => <li key={line}>{line}</li>)}</ul>
                  {album && (
                    <div className="package-photos">
                      <ul>
                        {album.hang.map((photo) => (
                          <li key={photo.id} style={{ '--w': (photo.ratio / total).toFixed(4) }}><PhotoLink photo={photo} to={photo.path} sizes="(max-width: 700px) 25vw, 12vw" /></li>
                        ))}
                      </ul>
                      <Link to={album.path}>See {album.title.toLowerCase()}</Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <section className="faq" aria-labelledby="faq-title">
            <h2 id="faq-title">Good to know</h2>
            <dl>
              {FAQ.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
            </dl>
          </section>
          <section className="contact-band" id="contact" aria-labelledby="contact-title">
            <div>
              <h2 id="contact-title" className="big-title">Rather write first?</h2>
              <p className="lead">Tell me who or what you'd like photographed, and roughly when. Not sure which package fits? Say that.</p>
            </div>
            <ContactForm />
          </section>
        </div>
      </main>
      <div className="wall" style={paint(PLASTER)}><Footer /></div>
    </>
  );
}
