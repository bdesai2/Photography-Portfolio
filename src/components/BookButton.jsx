import React from 'react';
import { CALENDLY_URL } from '../data/site';
import { track } from '../lib/analytics';

const ASSETS = 'https://assets.calendly.com/assets/external/widget';
let loading;

// Calendly loads on the first click instead of slowing down every page.
function loadCalendly() {
  if (window.Calendly) return Promise.resolve();
  loading ||= new Promise((resolve, reject) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${ASSETS}.css` });
    const js = Object.assign(document.createElement('script'), { src: `${ASSETS}.js`, async: true, onload: resolve, onerror: reject });
    document.head.append(css, js);
  }).catch((err) => { loading = null; throw err; });
  return loading;
}

export default function BookButton({ pkg }) {
  const url = `${CALENDLY_URL}?a1=${encodeURIComponent(pkg.name)}`;
  const onClick = async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    track('booking_initiated', { package: pkg.name, value: pkg.price, currency: 'USD' });
    try {
      await loadCalendly();
      window.Calendly.initPopupWidget({ url });
    } catch {
      window.location.href = url; // widget blocked or offline: use Calendly's own page
    }
  };
  return <a className="button" href={url} onClick={onClick}>Book a consultation<span className="sr-only"> for {pkg.name}</span></a>;
}
