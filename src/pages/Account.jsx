import { useState } from 'react';
import { ProfileOption, ProfileSwitch } from '../components/ProfileControls.jsx';
import { useTheme } from '../components/Theme.jsx';
import { Field, Form, QueryState, useQuery } from '../ui.jsx';
import { accountActions, canOpenAccountPage, confirmPassword, profileQuery, publicError } from '../accountService.js';
import { CodeField, NewPasswordFields, PasswordField } from './Auth.jsx';

function Avatar({ photo, name }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = photo && /^https:\/\//i.test(photo) && !failed;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('');
  return <div className="account-avatar">{showPhoto ? <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : <span aria-hidden="true">{initials || 'P'}</span>}</div>;
}

export function AccountHeading({ title, description, eyebrow = 'Cuenta Pawly' }) {
  return <div className="account-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>;
}

function Section({ title, children }) {
  return <section className="card account-card"><h2>{title}</h2>{children}</section>;
}

// Las opciones nativas o pendientes se distinguen de las acciones que la web puede ejecutar.
export function AccountHome({ session, onLogout }) {
  const { user, menu } = session;
  const allowed = page => canOpenAccountPage(page, menu);
  return <>
    <AccountHeading title="Tu Cuenta Pawly" description="Accede a tus mascotas, tus cuidados y tus preferencias." />
    <section className="card profile-banner">
      <Avatar photo={user.fotoPerfil} name={user.nombre} />
      <div><h2>{user.nombre}</h2><p>{user.correo}</p></div>
      {allowed('editar-perfil') && <a className="button outline" href="#editar-perfil">Editar perfil</a>}
    </section>
    <div className="account-grid">
      <Section title="Mi cuenta">
        {allowed('PERFIL') && <ProfileOption icon="user" title="Información personal" description="Tu nombre, correo y datos de contacto" href="#PERFIL" />}
        {allowed('editar-perfil') && <ProfileOption icon="user" title="Edición de perfil" description="Actualiza tu nombre, teléfono y ciudad" href="#editar-perfil" />}
      </Section>
      <Section title="Mis mascotas">
        {allowed('MASCOTAS') && <><ProfileOption icon="paw" title="Mascotas registradas" description="Consulta tus mascotas y sus cuidados" href="#MASCOTAS" /><ProfileOption icon="qr" title="Placas QR" description="Revisa el estado de sus fichas públicas" href="#placas" /></>}
        <ProfileOption icon="bell" title="Alertas de extravío" description="Elige si quieres recibir los avisos de Pawly" href="#alertas" />
      </Section>
      <Section title="Seguridad"><ProfileOption icon="shield" title="Contraseña, correo y sesiones" description="Revisa las opciones de seguridad de Cuenta Pawly" href="#seguridad" /></Section>
      <Section title="Configuración">
        <ProfileOption icon="sun" title="Apariencia" description="Modo claro, oscuro o del sistema" href="#apariencia" />
        <ProfileOption icon="bell" title="Notificaciones" description="Alertas de extravío y avisos de la app" href="#notificaciones" />
        <ProfileOption icon="shield" title="Privacidad" description="Visibilidad y protección de tus datos" href="#privacidad" />
      </Section>
      <Section title="General">
        <ProfileOption icon="message" title="Ayuda" description="Encuentra tus opciones de Cuenta Pawly" href="#ayuda" />
        <ProfileOption icon="book" title="Términos y condiciones" description="Información de uso" href="#terminos" />
        <ProfileOption icon="paw" title="Acerca de PawlyApp" description="Conoce la aplicación" href="#acerca" />
        <ProfileOption icon="logout" title="Cerrar sesión" description="Revoca la sesión actual en Pawly" action={onLogout} />
      </Section>
    </div>
  </>;
}

export function AccountProfile({ api, onError }) {
  const result = useQuery(api, profileQuery, {}, onError);
  return <><AccountHeading title="Información personal" /><QueryState result={result}>{({ me }) => <>
    <section className="card profile-banner"><Avatar key={me.fotoPerfil} photo={me.fotoPerfil} name={me.nombre} /><div><h2>{me.nombre}</h2><p>{me.correo}</p></div><a className="button outline" href="#editar-perfil">Editar perfil</a></section>
    <Section title="Datos de contacto"><dl className="profile-data"><div><dt>Correo electrónico</dt><dd>{me.correo}</dd></div><div><dt>Ciudad</dt><dd>{me.ciudad || 'Sin registrar'}</dd></div><div><dt>Teléfono</dt><dd>{me.telefono || 'Sin registrar'}</dd></div></dl></Section>
  </>}</QueryState></>;
}

function EditProfile({ api, onError, onProfileSaved }) {
  const profile = useQuery(api, profileQuery, {}, onError);
  return <><AccountHeading title="Editar perfil" /><Section title="Datos personales">
    <QueryState result={profile}>{({ me }) => <Form onError={onError} label="Guardar perfil"
      action={async input => onProfileSaved(await accountActions.updateProfile(api, input))}>
      <Field name="nombre" label="Nombre" defaultValue={me.nombre} minLength={2} maxLength={100} autoComplete="name" required />
      <Field name="telefono" label="Teléfono" defaultValue={me.telefono || ''} maxLength={31} autoComplete="tel" type="tel" />
      <Field name="ciudad" label="Ciudad" defaultValue={me.ciudad || ''} maxLength={100} autoComplete="address-level2" />
    </Form>}</QueryState>
  </Section></>;
}

function EmailChange({ api, onError, onFinished }) {
  const [correo, setCorreo] = useState('');
  const [resend, setResend] = useState(false);
  const [notice, setNotice] = useState('');
  async function requestCode({ nuevoCorreo, passwordActual }) {
    const actual = nuevoCorreo.trim().toLowerCase();
    await accountActions.requestEmailChange(api, { nuevoCorreo: actual, passwordActual });
    setCorreo(actual);
    setResend(false);
    setNotice('Revisa el nuevo correo. El código vence en cinco minutos.');
  }
  async function confirm({ codigo }) {
    const result = await accountActions.confirmEmailChange(api, { nuevoCorreo: correo, codigo });
    if (result.requiereNuevoLogin) onFinished('Correo actualizado. Inicia sesión con tu nuevo correo.');
  }
  return <><AccountHeading title="Cambiar correo" /><Section title="Verificación por correo">
    {notice && <p role="status">{notice}</p>}
    {correo && !resend ? <>
      <p>Código para {correo}</p>
      <Form action={confirm} onError={onError} label="Confirmar cambio"><CodeField /></Form>
      <button type="button" className="outline" onClick={() => setResend(true)}>Pedir otro código</button>
    </> : <Form action={requestCode} onError={onError} label="Enviar código">
      <Field name="nuevoCorreo" label="Nuevo correo" type="email" maxLength={254} defaultValue={correo} autoComplete="email" required />
      <PasswordField name="passwordActual" label="Contraseña actual" autoComplete="current-password" />
    </Form>}
  </Section></>;
}

export function AccountSettings({ page, api, onError, onFinished, onProfileSaved }) {
  const { preference, dark, setPreference } = useTheme();
  if (page === 'editar-perfil') return <EditProfile {...{ api, onError, onProfileSaved }} />;
  if (page === 'cambiar-correo' || page === 'verificar-correo') return <EmailChange {...{ api, onError, onFinished }} />;
  if (page === 'cambiar-contrasena') return <><AccountHeading title="Cambiar contraseña" /><Section title="Credenciales">
    <Form label="Cambiar contraseña" onError={onError} action={async ({ passwordActual, nuevaPassword, confirmacion }) => {
      const result = await accountActions.changePassword(api, { passwordActual, nuevaPassword: confirmPassword(nuevaPassword, confirmacion) });
      if (result.requiereNuevoLogin) onFinished('Contraseña actualizada. Inicia sesión con la nueva contraseña.');
    }}>
      <PasswordField name="passwordActual" label="Contraseña actual" autoComplete="current-password" />
      <NewPasswordFields />
    </Form>
  </Section></>;
  if (page === 'apariencia') return <><AccountHeading title="Apariencia" description="Elige cómo se ve Pawly en este navegador." /><Section title="Tema">
    <ProfileSwitch icon={dark ? 'moon' : 'sun'} title="Modo oscuro" description="Cambia entre el tema claro y el oscuro" checked={dark} onChange={value => setPreference(value ? 'dark' : 'light')} />
    {preference !== 'system' && <button type="button" className="outline" onClick={() => setPreference('system')}>Usar tema del sistema</button>}
    {preference === 'system' && <p className="muted">Pawly está usando el tema de tu dispositivo.</p>}
  </Section></>;
  if (page === 'notificaciones') return <><AccountHeading title="Notificaciones" /><Section title="Avisos de Pawly"><ProfileOption icon="bell" title="Alertas de extravío" description="Gestiona las alertas de Cuenta Pawly" href="#alertas" /><ProfileOption icon="paw" title="Avisos en el teléfono" description="Adminístralos desde la configuración de Android" disabled /></Section></>;
  if (page === 'seguridad') return <><AccountHeading title="Seguridad" /><Section title="Protege tu cuenta">
    <ProfileOption icon="shield" title="Cambiar contraseña" description="Confirma tu contraseña actual" href="#cambiar-contrasena" />
    <ProfileOption icon="message" title="Cambiar correo" description="Verifica tu nueva dirección" href="#cambiar-correo" />
    <ProfileOption icon="logout" title="Administrar sesiones" description="Consulta las acciones disponibles para tu sesión" href="#sesiones" />
  </Section></>;

  const details = {
    sesiones: ['Administrar sesiones', 'Puedes revocar tu sesión actual desde «Cerrar sesión». La lista de dispositivos aún no está disponible.', '#seguridad', 'Volver a Seguridad'],
  }[page];
  const [title, text, href, action] = details;
  return <><AccountHeading title={title} /><div className="card"><p>{text}</p><a className="button outline" href={href}>{action}</a></div></>;
}
