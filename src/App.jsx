import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router-dom';
import Consent from './components/Consent';
import About from './pages/About';
import AllPhotos from './pages/AllPhotos';
import Book from './pages/Book';
import Collections from './pages/Collections';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Parks from './pages/Parks';
import PhotoSet from './pages/PhotoSet';
import { albums, nearestParks, parks, PARKS_PATH, redirects, series } from './lib/catalog';
import { pageView, startAnalytics } from './lib/analytics';
import { applyMeta, metaFor } from './lib/meta';

const Admin = lazy(() => import('./pages/Admin'));

// Only ever drawn in the browser, so the built page holds no admin markup.
function AdminRoute() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <Suspense fallback={null}><Admin /></Suspense> : null;
}

function Album() {
  const { slug } = useParams();
  const index = albums.findIndex((a) => a.slug === slug);
  return index < 0 ? <NotFound /> : <PhotoSet key={slug} set={albums[index]} next={[albums[(index + 1) % albums.length]]} />;
}

function Park() {
  const { slug } = useParams();
  const index = parks.findIndex((p) => p.slug === slug);
  return index < 0 ? <NotFound /> : <PhotoSet key={slug} set={parks[index]} next={nearestParks(parks[index])} />;
}

function Series() {
  const { slug } = useParams();
  const index = series.findIndex((s) => s.slug === slug);
  return index < 0 ? <NotFound /> : <PhotoSet key={slug} set={series[index]} next={[series[(index + 1) % series.length]]} />;
}

// The wall a path belongs to. Opening a photo doesn't change it.
const wallOf = (path) => {
  const set = [...albums, ...parks, ...series].find((s) => path === s.path || path.startsWith(`${s.path}/`));
  return set ? set.path : path;
};

function PageChanges() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  const previous = useRef(null);

  useEffect(() => { startAnalytics(); }, []);

  useEffect(() => {
    const before = previous.current;
    previous.current = pathname;
    if (before === null) return; // first load: the HTML is already right
    applyMeta(metaFor(pathname));
    if (before !== pathname) pageView(pathname);
    const target = hash && document.getElementById(hash.slice(1));
    if (target) { target.scrollIntoView(); return; }
    if (type === 'POP' || wallOf(before) === wallOf(pathname)) return;
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash, type]);
  return null;
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <PageChanges />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/albums" element={<Collections />} />
        {redirects.map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
        <Route path="/albums/:slug/:photoId?" element={<Album />} />
        <Route path="/photos" element={<AllPhotos />} />
        <Route path="/series/:slug/:photoId?" element={<Series />} />
        <Route path={PARKS_PATH} element={<Parks />} />
        <Route path={`${PARKS_PATH}/:slug/:photoId?`} element={<Park />} />
        <Route path="/book" element={<Book />} />
        <Route path="/about" element={<About />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Consent />
    </>
  );
}
