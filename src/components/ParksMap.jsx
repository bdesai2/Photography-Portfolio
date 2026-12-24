import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import map from '../data/parks-map.json';
import { parks } from '../lib/catalog';
import { sized } from '../lib/cloudinary';

const visited = new Map(parks.map((p) => [p.name, p]));

// Filled dots are photographed parks and open their page; open rings are still
// to come. The list below the map has the same links, so the map itself is
// hidden from screen readers and skipped by the keyboard.
export default function ParksMap({ active, onActive }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const name = hovered || active;
  const spot = name && map.parks.find((p) => p.name === name);
  const right = spot && spot.x > map.width - 260;
  const seen = spot && visited.get(spot.name);
  // The preview sits on whichever side of the dot has room for it.
  const left = seen && spot.x > map.width / 2;
  return (
    <svg className="parks-map" viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden="true">
      <path className="map-land" d={map.nation} />
      <path className="map-borders" d={map.borders} />
      {map.parks.filter((p) => !visited.has(p.name)).map((p) => (
        <circle key={p.name} className="map-todo" cx={p.x} cy={p.y} r="4.5" onPointerEnter={() => setHovered(p.name)} onPointerLeave={() => setHovered(null)} />
      ))}
      {map.parks.filter((p) => visited.has(p.name)).map((p) => (
        <g key={p.name} className={`map-done ${name === p.name ? 'is-active' : ''}`} onPointerEnter={() => { setHovered(p.name); onActive?.(p.name); }} onPointerLeave={() => { setHovered(null); onActive?.(null); }} onClick={() => navigate(visited.get(p.name).path)}>
          <circle className="map-hit" cx={p.x} cy={p.y} r="13" />
          <circle cx={p.x} cy={p.y} r="6.5" />
        </g>
      ))}
      {seen && (
        <image className="map-photo" href={sized(seen.cover.url, 400)} width="210" height="140" preserveAspectRatio="xMidYMid slice" x={spot.x + (left ? -230 : 20)} y={Math.min(Math.max(spot.y - 70, 0), map.height - 175)} />
      )}
      {seen && <text className="map-name" x={spot.x + (left ? -230 : 20)} y={Math.min(Math.max(spot.y - 70, 0), map.height - 175) + 164}>{spot.name}</text>}
      {spot && !seen && (
        <text className="map-name" x={spot.x + (right ? -14 : 14)} y={spot.y + 6} textAnchor={right ? 'end' : 'start'}>
          {spot.name}, not yet
        </text>
      )}
    </svg>
  );
}

export const parksTotal = map.total;
