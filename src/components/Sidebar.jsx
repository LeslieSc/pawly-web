import Icon from './Icon.jsx';
import { canOpenAccountPage } from '../accountService.js';

const icons = { PERFIL: 'user', MASCOTAS: 'paw', ACTIVIDAD: 'activity', HISTORIAL: 'heart', CITAS: 'calendar', USUARIOS: 'shield' };

export default function Sidebar({ menu, page, admin = false, onLogout, signingOut }) {
  const link = (id, title, icon) => <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}><Icon name={icon} size={19} /><span>{title}</span></a>;
  // El panel administrativo se compone solo de las opciones que Neo4j devuelve al usuario.
  const groups = menu.filter(item => !item.parentId && (admin ? item.id === 'ADMINISTRACION' : item.id !== 'ADMINISTRACION')).sort((a, b) => a.order - b.order);
  return <aside className="sidebar" aria-label={admin ? 'Opciones administrativas' : 'Opciones de tu cuenta'}>
    <div className="sidebar-heading"><span className="option-icon"><Icon name={admin ? 'shield' : 'user'} size={19} /></span><strong>{admin ? 'Administración' : 'Cuenta Pawly'}</strong></div>
    <nav aria-label={admin ? 'Navegación administrativa' : 'Navegación de la cuenta'}>
      {link('cuenta', admin ? 'Volver a mi cuenta' : 'Resumen', admin ? 'arrow' : 'user')}
      {groups.map(group => {
        const items = menu.filter(item => item.parentId === group.id).sort((a, b) => a.order - b.order);
        return items.length > 0 && <div key={group.id} className="sidebar-group"><small>{group.title}</small>{items.map(item => link(item.id, item.title, icons[item.id] || 'paw'))}</div>;
      })}
      {!admin && <div className="sidebar-group"><small>Preferencias</small>{link('apariencia', 'Apariencia', 'sun')}{link('seguridad', 'Seguridad', 'shield')}{canOpenAccountPage('USUARIOS', menu) && link('USUARIOS', 'Panel administrativo', 'shield')}</div>}
      <button type="button" className="sidebar-logout" onClick={onLogout} disabled={signingOut}><Icon name="logout" size={19} />{signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</button>
    </nav>
  </aside>;
}
