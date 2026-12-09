import test from 'node:test';
import assert from 'node:assert/strict';
import { canOpenAccountPage, endSession, openSession, validateCredentials } from '../src/accountService.js';

// Estas pruebas aíslan el transporte de GraphQL para verificar la sesión y los permisos en la web.
test('registro valida confirmación, correo y contraseña antes de cualquier solicitud', () => {
  const form = { nombre: ' Ana ', correo: ' ANA@example.invalid ', password: 'una-clave', confirmacion: 'distinta' };
  assert.throws(() => validateCredentials(form, true), /no coinciden/);
  assert.deepEqual(validateCredentials({ ...form, confirmacion: form.password }, true), { name: 'Ana', email: 'ana@example.invalid', password: 'una-clave' });
});

test('el token acompaña a miMenu y se limpia después de confirmar logout', async () => {
  const pending = { id: 'prueba', nombre: 'Ana', correo: 'ana@example.invalid' };
  let token;
  const api = {
    setToken(value) { token = value; },
    async query(query, variables) {
      if (query.includes('login(')) {
        assert.deepEqual(variables, { correo: pending.correo, password: 'una-clave' });
        assert.equal(token, undefined);
        return { login: { token: 'sesion-prueba', usuario: pending } };
      }
      assert.equal(token, 'sesion-prueba');
      return query.includes('miMenu') ? { miMenu: [] } : { logout: true };
    },
  };
  assert.deepEqual(await openSession(api, { email: pending.correo, password: 'una-clave' }), { user: pending, menu: [] });
  await endSession(api);
  assert.equal(token, null);
});

test('si falla Neo4j, el cliente revoca la sesión que no llegó a abrir el portal', async () => {
  const calls = [];
  const api = {
    setToken(value) { calls.push(value); },
    async query(query) {
      if (query.includes('login(')) return { login: { token: 'sesion-prueba', usuario: {} } };
      if (query.includes('miMenu')) throw Error('Menú no disponible');
      assert.match(query, /logout/);
      calls.push('revocación');
      return { logout: true };
    },
  };
  await assert.rejects(openSession(api, { email: 'ana@example.invalid', password: 'una-clave' }), /Menú no disponible/);
  assert.deepEqual(calls, ['sesion-prueba', 'revocación', null]);
});

test('la interfaz hereda permisos de Neo4j para mascotas, perfil y administración', () => {
  const tutor = [{ id: 'PERFIL', parentId: 'CUENTA' }, { id: 'MASCOTAS', parentId: 'CUENTA' }];
  assert.equal(canOpenAccountPage('USUARIOS', tutor), false);
  assert.equal(canOpenAccountPage('placas', tutor), true);
  assert.equal(canOpenAccountPage('placas', []), false);
  assert.equal(canOpenAccountPage('editar-perfil', tutor), true);
  assert.equal(canOpenAccountPage('nueva-actividad', tutor), false);
  assert.equal(canOpenAccountPage('USUARIOS', [...tutor, { id: 'USUARIOS', parentId: 'ADMINISTRACION' }]), true);
});
