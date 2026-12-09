import { ApiError } from './api.js';

// Las operaciones de sesión y perfil corresponden al contrato compartido con Android.
const loginMutation = `mutation IniciarSesion($correo: String!, $password: String!) {
  login(correo: $correo, password: $password) { token usuario { id nombre correo fotoPerfil } }
}`;
const menuQuery = '{miMenu{id title parentId order path icon}}';
const profileFields = 'id nombre correo fotoPerfil ciudad telefono estado correoVerificado';
export const profileQuery = `{me{${profileFields}}}`;

export function validateCredentials({ nombre, correo, password, confirmacion }, signup) {
  const email = correo.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError('Escribe un correo electrónico válido.', 'FORM');
  if (signup && !nombre.trim()) throw new ApiError('Escribe tu nombre.', 'FORM');
  if (!password || (signup && password.length < 8)) throw new ApiError(signup ? 'Usa al menos 8 caracteres en la contraseña.' : 'Escribe tu contraseña.', 'FORM');
  if (signup && confirmacion !== password) throw new ApiError('Las contraseñas no coinciden.', 'FORM');
  return { email, password, name: nombre?.trim() };
}

const envios = 'aceptado expiraEnSegundos reenvioEnSegundos';

export const accountActions = {
  register: (api, { name, email, password }) => api.query(
    `mutation Registro($input: IniciarRegistroInput!) { iniciarRegistro(input: $input) { ${envios} ticketRegistro } }`,
    { input: { nombre: name, correo: email, password } }
  ).then(data => data.iniciarRegistro),
  resendRegistration: (api, ticketRegistro) => api.query(
    `mutation Reenviar($ticketRegistro: String!) { reenviarCodigoVerificacion(ticketRegistro: $ticketRegistro) { ${envios} } }`,
    { ticketRegistro }
  ).then(data => data.reenviarCodigoVerificacion),
  verifyRegistration: (api, values) => api.query(
    'mutation Verificar($correo: String!, $ticketRegistro: String!, $codigo: String!) { verificarCorreo(correo: $correo, ticketRegistro: $ticketRegistro, codigo: $codigo) { aceptado } }',
    values
  ),
  recover: (api, correo) => api.query(
    `mutation Recuperar($correo: String!) { solicitarRecuperacionPassword(correo: $correo) { ${envios} } }`, { correo }
  ).then(data => data.solicitarRecuperacionPassword),
  verifyRecovery: (api, values) => api.query(
    'mutation Validar($correo: String!, $codigo: String!) { verificarCodigoRecuperacion(correo: $correo, codigo: $codigo) { autorizacion expiraEnSegundos } }',
    values
  ).then(data => data.verificarCodigoRecuperacion),
  resetPassword: (api, values) => api.query(
    'mutation Restablecer($autorizacion: String!, $nuevaPassword: String!) { restablecerPassword(autorizacion: $autorizacion, nuevaPassword: $nuevaPassword) { requiereNuevoLogin } }',
    values
  ).then(data => data.restablecerPassword),
  updateProfile: (api, input) => api.query(
    `mutation Perfil($input: ActualizarPerfilInput!) { actualizarPerfil(input: $input) { ${profileFields} } }`, { input }
  ).then(data => data.actualizarPerfil),
  changePassword: (api, values) => api.query(
    'mutation Cambiar($passwordActual: String!, $nuevaPassword: String!) { cambiarPassword(passwordActual: $passwordActual, nuevaPassword: $nuevaPassword) { requiereNuevoLogin } }',
    values
  ).then(data => data.cambiarPassword),
  requestEmailChange: (api, values) => api.query(
    `mutation Solicitar($nuevoCorreo: String!, $passwordActual: String!) { solicitarCambioCorreo(nuevoCorreo: $nuevoCorreo, passwordActual: $passwordActual) { ${envios} } }`, values
  ).then(data => data.solicitarCambioCorreo),
  confirmEmailChange: (api, values) => api.query(
    'mutation Confirmar($nuevoCorreo: String!, $codigo: String!) { confirmarCambioCorreo(nuevoCorreo: $nuevoCorreo, codigo: $codigo) { requiereNuevoLogin } }',
    values
  ).then(data => data.confirmarCambioCorreo),
};

export function confirmPassword(nuevaPassword, confirmacion) {
  if (nuevaPassword !== confirmacion) throw new ApiError('Las contraseñas no coinciden.', 'FORM');
  return nuevaPassword;
}

export async function endSession(api) {
  const { logout } = await api.query('mutation CerrarSesion { logout }');
  if (!logout) throw new ApiError('Pawly no confirmó el cierre de sesión. Inténtalo de nuevo.', 'SERVER');
  api.setToken(null);
}

export async function openSession(api, { email, password }) {
  const { login } = await api.query(loginMutation, { correo: email, password });
  api.setToken(login.token);
  try {
    const { miMenu } = await api.query(menuQuery);
    return { user: login.usuario, menu: miMenu };
  } catch (error) {
    // Si Neo4j falla al cargar el menú, se intenta revocar la sesión recién creada.
    try { await endSession(api); } catch { api.setToken(null); }
    throw error;
  }
}

// Solo el menú autorizado de Neo4j abre rutas protegidas. Las pantallas auxiliares heredan su permiso.
export const routePermission = {
  'editar-perfil': 'PERFIL', 'nueva-mascota': 'MASCOTAS', detalle: 'MASCOTAS', placas: 'MASCOTAS', 'nueva-actividad': 'ACTIVIDAD',
};
export const accountPages = ['cuenta', 'apariencia', 'seguridad', 'cambiar-contrasena', 'cambiar-correo', 'verificar-correo', 'sesiones', 'notificaciones', 'alertas'];
export const infoPages = ['acerca', 'ayuda', 'privacidad', 'terminos'];

export function canOpenAccountPage(page, menu) {
  if (accountPages.includes(page) || infoPages.includes(page)) return true;
  const required = Object.hasOwn(routePermission, page) ? routePermission[page] : page;
  return menu.some(item => item.id === required && item.parentId);
}

export function publicError(error) {
  if (['FORM', 'NETWORK', 'CONFIGURATION', 'SERVER', 'BAD_USER_INPUT', 'INVALID_CODE', 'INVALID_CREDENTIALS',
    'EMAIL_UNAVAILABLE', 'REGISTRATION_EXPIRED', 'RATE_LIMITED', 'SERVICE_UNAVAILABLE', 'STALE_AUTHORIZATION'].includes(error.code)) return error.message;
  if (error.code === 'UNAUTHENTICATED') return 'Tu sesión terminó. Vuelve a iniciar sesión.';
  if (error.code === 'FORBIDDEN') return 'Tu cuenta no tiene permiso para esta acción.';
  if (/correo o contraseña incorrect|credencial|usuario.*exist|correo.*us[ao]|correo.*registrad/i.test(error.message ?? '') && error.code !== 'INTERNAL_SERVER_ERROR') return error.message;
  if (/incorrect/i.test(error.message ?? '')) return 'Revisa tu correo y contraseña e inténtalo de nuevo.';
  return 'Pawly no pudo completar la solicitud. Inténtalo en un momento.';
}
