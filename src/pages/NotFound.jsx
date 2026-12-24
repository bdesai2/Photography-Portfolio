import React from 'react';
import { Link } from 'react-router-dom';
import Wall from '../components/Wall';
import { PLASTER } from '../data/site';

export default function NotFound() {
  return (
    <Wall room={PLASTER}>
      <div className="page-head">
        <h1>Nothing hanging here</h1>
        <p className="lead">This page doesn't exist, or the photo was taken down. Try the <Link to="/albums">collections</Link>.</p>
      </div>
    </Wall>
  );
}
