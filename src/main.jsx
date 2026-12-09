import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PublicDogId from './PublicDogId.jsx';
import { ThemeProvider } from './components/Theme.jsx';
import './style.css';

// Los enlaces de placas tienen su propia vista pública y la cuenta conserva sus rutas con hash.
const isDogId = /^\/p(?:\/|$)/.test(location.pathname);
createRoot(document.getElementById('app')).render(
  <React.StrictMode><ThemeProvider>{isDogId ? <PublicDogId pathname={location.pathname} /> : <App />}</ThemeProvider></React.StrictMode>
);
