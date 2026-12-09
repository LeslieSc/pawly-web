import Icon, { PawlyMark } from './Icon.jsx';

// Las filas de perfil comparten icono, descripción y una acción claramente identificable.
export function ProfileOption({ icon, title, description, href, action, disabled = false }) {
  const content = <><span className="option-icon"><Icon name={icon} /></span><span className="option-copy"><strong>{title}</strong><span>{description}</span></span>{!disabled && <Icon name="chevron" size={18} />}</>;
  if (href) return <a className="profile-option" href={href}>{content}</a>;
  if (action) return <button type="button" className="profile-option" onClick={action}>{content}</button>;
  return <div className="profile-option" aria-disabled={disabled || undefined}>{content}</div>;
}

export function ProfileSwitch({ icon, title, description, checked, onChange, disabled }) {
  return <label className="profile-option profile-switch">
    <span className="option-icon"><Icon name={icon} /></span>
    <span className="option-copy"><strong>{title}</strong><span>{description}</span></span>
    <input type="checkbox" role="switch" aria-label={title} checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} />
  </label>;
}

// Durante un guardado el formulario conserva visible su contenido y bloquea otra solicitud.
export function PawLoader({ label = 'Cargando…', overlay = false }) {
  return <div className={overlay ? 'paw-loader paw-loader-overlay' : 'paw-loader'} role="status"><PawlyMark /><span>{label}</span></div>;
}
