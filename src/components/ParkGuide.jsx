import React from 'react';
import { NPS_CODES } from '../data/site';

export const emphasis = (text) => text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

// "Double Arch — two arches sharing a base": the name is set apart so a list can be scanned.
function Point({ text }) {
  const [, name, rest] = text.match(/^([^—]{3,70}?) — (.+)$/s) || [];
  return name ? <><strong>{emphasis(name)}</strong><br />{emphasis(rest[0].toUpperCase() + rest.slice(1))}</> : emphasis(text);
}

const FIRST = 'Taking photos there';

export default function ParkGuide({ park }) {
  if (!park.guide.length) return null;
  const code = NPS_CODES[park.id];
  const guide = [...park.guide].sort((a, b) => (b.title === FIRST) - (a.title === FIRST));
  return (
    <section className="guide" aria-labelledby="guide-title">
      <div className="guide-head">
        <h2 id="guide-title">If you're going to {park.name}</h2>
        {code && <p><a href={`https://www.nps.gov/${code}/index.htm`}>Check current conditions on nps.gov</a>. Closures, permits and fees change, and these notes may not keep up.</p>}
      </div>
      <div>
        {guide.map(({ title, points }, i) => (
          <details key={title} open={i === 0}>
            <summary>{title}</summary>
            <ul>{points.map((point) => <li key={point}><Point text={point} /></li>)}</ul>
          </details>
        ))}
      </div>
    </section>
  );
}

// The guide's own words about what's in one photo, when it has any.
export function tipFor(photo) {
  if (!photo.tip) return null;
  return (photo.home.guide || []).flatMap((g) => g.points).find((p) => p.includes(photo.tip)) || null;
}
