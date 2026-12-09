import { useState } from 'react';
import Icon, { PawlyMark } from '../components/Icon.jsx';
import { Field, Form } from '../ui.jsx';
import { LegalLinks } from '../components/LegalDocument.jsx';
import { accountActions, confirmPassword, openSession, publicError, validateCredentials } from '../accountService.js';

export function PasswordField({ name, label, autoComplete, minLength }) {
  const [visible, setVisible] = useState(false);
  return <div className="password-field">
    <label htmlFor={name}>{label}</label>
    <div className="password-control">
      <input id={name} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} maxLength={128} required />
      <button type="button" className="icon-button" aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible(value => !value)}><Icon name={visible ? 'eyeOff' : 'eye'} size={20} /></button>
    </div>
  </div>;
}

export function CodeField() {
  return <Field name="codigo" label="Código de seis dígitos" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required />;
}

export function NewPasswordFields() {
  return <>
    <PasswordField name="nuevaPassword" label="Nueva contraseña" autoComplete="new-password" minLength={8} />
    <PasswordField name="confirmacion" label="Confirmar contraseña" autoComplete="new-password" minLength={8} />
  </>;
}

function AccountVerification({ api, signup, onFinished }) {
  const [pending, setPending] = useState(null);
  const [authorization, setAuthorization] = useState(null);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [resending, setResending] = useState(false);
  const onError = error => setMessage(publicError(error));
  async function start(values) {
    setMessage('');
    if (signup) {
      const credentials = validateCredentials(values, true);
      const result = await accountActions.register(api, credentials);
      setPending({ correo: credentials.email, ticketRegistro: result.ticketRegistro });
    } else {
      const correo = values.correo.trim().toLowerCase();
      await accountActions.recover(api, correo);
      setPending({ correo });
    }
  }
  async function verify({ codigo }) {
    setMessage('');
    if (signup) {
      await accountActions.verifyRegistration(api, { ...pending, codigo });
      onFinished('Tu cuenta está lista. Inicia sesión para continuar.');
    } else {
      const result = await accountActions.verifyRecovery(api, { ...pending, codigo });
      setAuthorization(result.autorizacion);
    }
  }
  async function resend() {
    if (resending) return;
    setResending(true);
    setMessage('');
    setNotice('');
    try {
      if (signup) await accountActions.resendRegistration(api, pending.ticketRegistro);
      else await accountActions.recover(api, pending.correo);
      setNotice(signup ? 'Enviamos otro código.' : 'Si el correo es elegible, recibirás un código.');
    } catch (error) { onError(error); }
    finally { setResending(false); }
  }
  async function reset({ nuevaPassword, confirmacion }) {
    setMessage('');
    const result = await accountActions.resetPassword(api, {
      autorizacion: authorization, nuevaPassword: confirmPassword(nuevaPassword, confirmacion)
    });
    if (result.requiereNuevoLogin) onFinished('Contraseña actualizada. Inicia sesión con la nueva contraseña.');
  }

  function restart() {
    setPending(null);
    setAuthorization(null);
    setMessage('');
    setNotice('');
  }

  return <>
    {message && <p className="inline-error" role="alert">{message}</p>}
    {notice && <p role="status">{notice}</p>}
    {authorization ? <Form action={reset} label="Guardar nueva contraseña" onError={onError}>
      <NewPasswordFields />
    </Form> : pending ? <>
      <p className="muted">{signup ? 'Escribe el código que enviamos a ' + pending.correo : 'Si el correo es elegible, recibirás un código.'} El código vence en cinco minutos.</p>
      <Form action={verify} label="Verificar código" onError={onError}><CodeField /></Form>
      <button type="button" className="outline" onClick={resend} disabled={resending}>Reenviar código</button>
    </> : <Form action={start} label="Enviar código" onError={onError} overlay>
      {signup && <Field name="nombre" label="Nombre completo" required maxLength={100} autoComplete="name" />}
      <Field name="correo" label="Correo electrónico" type="email" required maxLength={254} autoComplete="username" />
      {signup && <>
        <PasswordField name="password" label="Contraseña" autoComplete="new-password" minLength={8} />
        <PasswordField name="confirmacion" label="Confirmar contraseña" autoComplete="new-password" minLength={8} />
      </>}
    </Form>}
    {signup && !pending && <LegalLinks api={api} intro="Antes de crear tu cuenta, consulta los" />}
    {pending && <button type="button" className="outline" onClick={restart} disabled={resending}>Volver a empezar</button>}
    <p className="auth-alternate"><a href="#login">Volver a iniciar sesión</a></p>
  </>;
}

export default function Auth({ page, api, publicApi, onLogin, onFinished }) {
  const signup = page === 'registro';
  const recovery = page === 'recuperar';
  const [message, setMessage] = useState('');

  async function authenticate(values) {
    setMessage('');
    const credentials = validateCredentials(values, false);
    onLogin(await openSession(api, credentials));
  }

  return <div className="auth-layout">
    <aside className="auth-side">
      <span className="auth-paw"><PawlyMark /></span>
      <p className="eyebrow">Cuenta Pawly</p>
      <h2>Cada mascota<br /> tiene su historia.</h2>
      <p>Usa la misma cuenta en Android y en la web para consultar tus mascotas y sus cuidados.</p>
      <a href="#inicio" className="text-link">Volver a Pawly <Icon name="arrow" size={16} /></a>
    </aside>
    <section className="card auth" aria-labelledby="auth-title">
      <p className="eyebrow">{signup ? 'Un nuevo comienzo' : recovery ? 'Cuenta Pawly' : 'Qué gusto verte'}</p>
      <h1 id="auth-title">{signup ? 'Crea tu cuenta' : recovery ? 'Recupera tu contraseña' : 'Inicia sesión'}</h1>
      {signup || recovery ? <AccountVerification api={publicApi} signup={signup} onFinished={onFinished} /> : <>
        <p className="muted">Entra con tu correo de Cuenta Pawly.</p>
        {message && <p className="inline-error" role="alert">{message}</p>}
        <Form action={authenticate} onError={error => setMessage(publicError(error))} label="Iniciar sesión" busyLabel="Iniciando sesión…" overlay>
          <Field name="correo" label="Correo electrónico" type="email" required maxLength={254} autoComplete="username" />
          <PasswordField name="password" label="Contraseña" autoComplete="current-password" minLength={1} />
          <a className="text-link forgot" href="#recuperar">¿Olvidaste tu contraseña?</a>
        </Form>
        <p className="auth-alternate">¿Primera vez en Pawly? <a href="#registro">Crea una cuenta</a></p>
      </>}
    </section>
  </div>;
}
