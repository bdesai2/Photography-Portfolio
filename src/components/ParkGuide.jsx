import React from 'react';
import { NPS_CODES } from '../data/site';

const emphasis = (text) => text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

export default function ParkGuide({ park }) {
  if (!park.guide.length) return null;
  const code = NPS_CODES[park.id];
  return (
    <section className="guide" aria-labelledby="guide-title">
      <div className="guide-head">
        <h2 id="guide-title">If you're going</h2>
        {code && <p><a href={`https://www.nps.gov/${code}/index.htm`}>Check current conditions on nps.gov</a>. Closures, permits and fees change, and these notes may not keep up.</p>}
      </div>
      <div>
        {park.guide.map(({ title, points }, i) => (
          <details key={title} open={i === 0}>
            <summary>{title}</summary>
            <ul>{points.map((point) => <li key={point}>{emphasis(point)}</li>)}</ul>
          </details>
        ))}
      </div>
    </section>
  );
}
