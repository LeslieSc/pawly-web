import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { legalDocuments, legalParagraphs, legalQuery } from '../src/legal.js';

let server;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await server?.close(); });

test('cada ruta legal pide su tipo a la consulta pública documentoLegal', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(legalDocuments).map(([page, { tipo }]) => [page, tipo])),
    { terminos: 'TERMINOS_CONDICIONES', privacidad: 'AVISO_PRIVACIDAD' });
  assert.match(legalQuery, /documentoLegal\(tipo: \$tipo\) \{ tipo titulo contenido version fechaActualizacion \}/);
});

test('el contenido conserva sus párrafos y los saltos dentro de cada uno', () => {
  assert.deepEqual(legalParagraphs('Uno\r\n\r\n1. Título\nTexto\n \nTres\n'), ['Uno', '1. Título\nTexto', 'Tres']);
});

test('la pantalla legal muestra título, versión, fecha y párrafos escapados', async () => {
  const { LegalArticle } = await server.ssrLoadModule('/src/components/LegalDocument.jsx');
  const html = renderToStaticMarkup(createElement(LegalArticle, { document: {
    titulo: 'Aviso <x>', version: 3, fechaActualizacion: '2026-12-01T00:00:00.000Z', contenido: 'Primero\n\nSegundo'
  } }));
  assert.match(html, /Aviso &lt;x&gt;/);
  assert.match(html, /Versión 3 · Actualizado el 1\/12\/2026/);
  assert.equal(html.match(/<p>/g).length, 2);
});

test('en vista previa el documento aparece como no disponible y no consulta la API', async () => {
  const { default: Info } = await server.ssrLoadModule('/src/pages/Info.jsx');
  let calls = 0;
  const api = { query: async () => { calls++; return {}; } };
  for (const page of ['terminos', 'privacidad']) {
    const html = renderToStaticMarkup(createElement(Info, { page, api, preview: true }));
    assert.match(html, /Documento no disponible/);
  }
  assert.match(renderToStaticMarkup(createElement(Info, { page: 'privacidad', api, preview: true })), /Placas Dog ID/);
  assert.equal(calls, 0);
});

test('el registro ofrece los dos documentos sin salir del formulario', async () => {
  const { default: Auth } = await server.ssrLoadModule('/src/pages/Auth.jsx');
  const api = { query: async () => ({}) };
  const html = renderToStaticMarkup(createElement(Auth, { page: 'registro', api, publicApi: api, onLogin() {}, onFinished() {} }));
  assert.match(html, /href="#terminos">Términos y condiciones/);
  assert.match(html, /href="#privacidad">Aviso de privacidad/);
  const login = renderToStaticMarkup(createElement(Auth, { page: 'login', api, publicApi: api, onLogin() {}, onFinished() {} }));
  assert.doesNotMatch(login, /legal-links/);
});
