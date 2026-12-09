import { Footer, Navbar } from './components/SiteChrome.jsx';
import Sidebar from './components/Sidebar.jsx';

// Todas las pantallas comparten la identidad pública, incluida la ficha de una placa.
export function PublicLayout({ children, mainClass = '', status, ...navbar }) {
  return <><Navbar {...navbar} />{status && <div className="status" role="alert">{status}</div>}<main className={mainClass}>{children}</main><Footer fromPlate={navbar.fromPlate} /></>;
}

function WorkspaceLayout({ children, admin, page, session, onLogout, signingOut, status }) {
  return <PublicLayout mainClass={`account-shell${admin ? ' admin-shell' : ''}`} page={page} session={session} status={status}>
    <div className="workspace"><Sidebar menu={session.menu} page={page} admin={admin} onLogout={onLogout} signingOut={signingOut} /><div className="workspace-content" key={page}>{children}</div></div>
  </PublicLayout>;
}

export function AccountLayout(props) { return <WorkspaceLayout {...props} admin={false} />; }
export function AdminLayout(props) { return <WorkspaceLayout {...props} admin />; }
