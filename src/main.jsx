import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/archivo/wdth.css';
import './styles.css';
import App from './App';

const root = document.getElementById('root');
// Without transitions a photo change is immediate, which the lift-off animation needs.
const app = <React.StrictMode><BrowserRouter useTransitions={false}><App /></BrowserRouter></React.StrictMode>;

// Built pages arrive with their HTML in place; the dev server's don't.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
