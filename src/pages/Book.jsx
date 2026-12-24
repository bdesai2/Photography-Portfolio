import React from 'react';
import { Link } from 'react-router-dom';
import BookButton from '../components/BookButton';
import Wall from '../components/Wall';
import { FAQ, PACKAGES, PLASTER } from '../data/site';

export default function Book() {
  return (
    <Wall room={PLASTER} className="book">
      <div className="page-head">
        <h1>Book a session</h1>
        <p className="lead">Pick a package, then a time for a 30-minute consultation. We'll set the session date and details from there.</p>
      </div>
      <ul className="packages">
        {PACKAGES.map((p) => (
          <li key={p.id} id={p.id}>
            <h2>{p.name}</h2>
            <p className="package-price"><span>from ${p.price}</span> <span className="soft">{p.unit}</span></p>
            <ul>{p.includes.map((line) => <li key={line}>{line}</li>)}</ul>
            <BookButton pkg={p} />
          </li>
        ))}
      </ul>
      <section className="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Good to know</h2>
        <dl>
          {FAQ.map(({ q, a }) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
          <div><dt>Need something else?</dt><dd><Link to="/about#contact">Send me a message</Link> and tell me what you have in mind.</dd></div>
        </dl>
      </section>
    </Wall>
  );
}
