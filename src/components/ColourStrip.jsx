import React from 'react';
import { byColour } from '../lib/catalog';

const strips = byColour.filter((p) => p.tone);

// One sliver per photo, in its own colour. Decoration for the link above it.
export default function ColourStrip() {
  return (
    <div className="strip" aria-hidden="true">
      {strips.map((p) => <span key={p.id} style={{ background: p.tone }} />)}
    </div>
  );
}
