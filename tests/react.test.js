import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
let server;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await server?.close(); });
test('React renderiza el árbol completo del inicio sin depender de innerHTML', async () => {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const saved = globalThis.location;
  globalThis.location = { hash: '#inicio' };
  try {
    const html = renderToStaticMarkup(createElement(App));
    assert.ok(html.includes('Pequeños cuidados.'));
    assert.ok(html.includes('Crear cuenta'));
    assert.ok(html.includes('dog-hero.png'));
    assert.ok(html.includes('aria-label="Navegación principal"'));
    assert.match(html, /href="#ayuda">Cómo usar Pawly/);
    assert.doesNotMatch(html, /github\.com/i);
    // El pie enlaza a los dos documentos legales que sirve la API.
    assert.match(html, /href="#privacidad">Privacidad/);
    assert.match(html, /href="#terminos">Términos y condiciones/);
    globalThis.location.hash = '#acerca';
    const about = renderToStaticMarkup(createElement(App));
    assert.match(about, /href="#razas">Explorar razas/);
    assert.doesNotMatch(about, /github\.com/i);
  } finally { globalThis.location = saved; }
});
test('los componentes React escapan texto y conservan etiquetas accesibles', async () => {
  const { Empty, Field } = await server.ssrLoadModule('/src/ui.jsx');
  const html = renderToStaticMarkup(createElement(Empty, { title: '<script>alert(1)</script>' }, 'Sin registros'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  const field = renderToStaticMarkup(createElement(Field,{ name: 'nombre', label: 'Nombre', required: true }));
  assert.ok(field.includes('for="nombre"'));
  assert.ok(field.includes('id="nombre"'));
});

// Aísla las variantes visuales de la ficha sin añadir datos al sitio o a producción.
test('la ficha muestra solo la foto, los enlaces y el estado de extravío autorizados', async () => {
  const { DogIdCard } = await server.ssrLoadModule('/src/PublicDogId.jsx');
  const normal = renderToStaticMarkup(createElement(DogIdCard, {
    dog: { nombre: 'Prueba <1>', extraviado: false, foto: null, llamada: null, whatsapp: null }
  }));
  assert.match(normal, /Prueba &lt;1&gt;/);
  assert.match(normal, /dog-id-paw/);
  assert.doesNotMatch(normal, /dog-id-photo|Mascota extraviada|href="tel:|href="https:\/\/wa\.me/);

  const lost = renderToStaticMarkup(createElement(DogIdCard, {
    dog: { nombre: 'Prueba 2', extraviado: true, foto: 'https://images.example/pawly.png', llamada: null, whatsapp: 'https://wa.me/525500000000' }
  }));
  assert.match(lost, /Mascota extraviada/);
  assert.match(lost, /¡Ayúdame a regresar a casa!/);
  assert.match(lost, /referrerPolicy="no-referrer"/i);
  assert.match(lost, /href="https:\/\/wa\.me\/525500000000"/);
  assert.doesNotMatch(lost, /dog-id-paw|href="tel:/);
});
