import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { EMAIL, GURUSHOTS, INSTAGRAM, SITE_NAME } from '../data/site';
import { PARKS_PATH } from '../lib/catalog';
import { track } from '../lib/analytics';

export const paint = (room) => ({ '--wall': room.wall, '--ink': room.ink });

export function Header() {
  return (
    <header className="header">
      <Link to="/" className="brand">{SITE_NAME}</Link>
      <nav aria-label="Main">
        <NavLink to="/albums">Collections</NavLink>
        <NavLink to={PARKS_PATH}><span className="wide">National parks</span><span className="narrow">Parks</span></NavLink>
        <NavLink to="/photos">All photos</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <Link to="/book" className="button">Book a session</Link>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p>Wylie, Texas. Working across Dallas-Fort Worth. <Link to="/book">Book a session</Link></p>
      <ul>
        <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
        <li><a href={INSTAGRAM} onClick={() => track('social_click', { network: 'Instagram' })}>Instagram</a></li>
        <li><a href={GURUSHOTS} onClick={() => track('social_click', { network: 'GuruShots' })}>GuruShots</a></li>
      </ul>
      <p suppressHydrationWarning>© {new Date().getFullYear()} Bhargav Desai</p>
    </footer>
  );
}

// A whole page on one wall colour. Sections inside can be painted differently.
export default function Wall({ room, className = '', after, children }) {
  return (
    <div className={`wall page ${className}`} style={paint(room)}>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      {after}
      <Footer />
    </div>
  );
}
