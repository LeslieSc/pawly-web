import { useState } from 'react';
import Icon, { PawlyMark } from './Icon.jsx';
import { useTheme } from './Theme.jsx';

export function Brand({ href = '#inicio' }) {
  return <a className="logo" href={href} aria-label="Pawly inicio"><span className="logo-emblem"><PawlyMark /></span><span className="logo-name">pawly</span></a>;
}

// La navegación pública se comparte con la placa y mantiene los enlaces de cuenta separados.
export function Navbar({ page, session, fromPlate = false, preview, onUnavailable }) {
  const [open, setOpen] = useState(false);
  const { dark, setPreference } = useTheme();
  const link = route => `${fromPlate ? '/' : ''}#${route}`;
  const close = () => setOpen(false);
  const access = route => preview ? { href: link(route), onClick: event => { event.preventDefault(); close(); onUnavailable(); } } : { href: link(route), onClick: close };
  return <header className="site-header">
    <div className="site-bar">
      <Brand href={link('inicio')} />
      <nav className={`site-nav${open ? ' is-open' : ''}`} id="pawly-nav" aria-label="Navegación principal">
        {[['inicio', 'Inicio'], ['funciones', 'Funcionalidades'], ['razas', 'Explorar razas']].map(([id, title]) =>
          <a key={id} href={link(id)} onClick={close} aria-current={page === id ? 'page' : undefined}>{title}</a>)}
        {!session && !fromPlate && <a className="mobile-register" {...access('registro')}>Crear cuenta</a>}
      </nav>
      <div className="site-actions">
        <button type="button" className="icon-button outline" aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'} onClick={() => setPreference(dark ? 'light' : 'dark')}><Icon name={dark ? 'sun' : 'moon'} size={19} /></button>
        {session && <a className="button primary nav-account" href={link('cuenta')} aria-label="Mi Cuenta Pawly" onClick={close}><Icon name="user" size={17} /> <span>Mi cuenta</span></a>}
        {!session && !fromPlate && <><a className="button quiet nav-login" {...access('login')}>Entrar</a><a className="button primary nav-register" {...access('registro')}>Crear cuenta</a></>}
        <button type="button" className="icon-button outline mobile-menu" aria-label="Menú de navegación" aria-controls="pawly-nav" aria-expanded={open} onClick={() => setOpen(value => !value)}><Icon name="menu" size={20} /></button>
      </div>
    </div>
  </header>;
}

export function Footer({ fromPlate = false }) {
  const link = route => `${fromPlate ? '/' : ''}#${route}`;
  return <footer className="site-footer">
    <div className="footer-inner">
      <div><Brand href={link('inicio')} /><p>Cuidado, actividad y compañía en un solo lugar.</p></div>
      <nav aria-label="Información de Pawly"><a href={link('acerca')}>Acerca de PawlyApp</a><a href={link('ayuda')}>Ayuda</a><a href={link('privacidad')}>Privacidad</a><a href={link('terminos')}>Términos y condiciones</a></nav>
    </div>
  </footer>;
}
