import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createApi } from './api.js';
import { createCatalogApi } from './catalog.js';
import { accountPages, canOpenAccountPage, endSession, infoPages, publicError } from './accountService.js';
import { AccountLayout, AdminLayout, PublicLayout } from './layouts.jsx';
import { Empty } from './ui.jsx';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Info from './pages/Info.jsx';
import { AccountHome, AccountProfile, AccountSettings } from './pages/Account.jsx';
import { MyPlaques, LostAlerts } from './pages/DogIdAccount.jsx';
import { Breeds } from './pages/Breeds.jsx';
import { NewPet, Pets } from './pages/Pets.jsx';
import { Care } from './pages/Care.jsx';
import { Users } from './pages/Admin.jsx';

const homeRoutes = ['inicio', 'funciones', 'placas-pawly'];
const authRoutes = ['login', 'registro', 'recuperar'];
const publicRoutes = [...homeRoutes, ...authRoutes, 'razas', ...infoPages];
const readRoute = () => location.hash.slice(1) || 'inicio';

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <PublicLayout><Empty title="No pudimos mostrar esta pantalla">Recarga Pawly para volver a intentarlo.</Empty><button onClick={() => location.reload()}>Recargar</button></PublicLayout> : this.props.children;
  }
}

function Pawly() {
  const preview = import.meta.env.VITE_PREVIEW === 'true';
  const api = useMemo(() => createApi(import.meta.env.VITE_API_URL?.trim()), []);
  const publicApi = useMemo(() => createApi(import.meta.env.VITE_API_URL?.trim()), []);
  const catalog = useMemo(createCatalogApi, []);
  const [page, setPage] = useState(readRoute);
  // La sesión y la mascota seleccionada viven en memoria, igual que el token del cliente.
  const [session, setSession] = useState(null);
  const [petId, setPetId] = useState(null);
  const [status, setStatus] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const ending = useRef(false);
  const redirectNotice = useRef('');

  const clearSession = useCallback(() => { api.setToken(null); setSession(null); setPetId(null); }, [api]);
  const onError = useCallback(error => {
    const message = publicError(error);
    if (error.code === 'UNAUTHENTICATED') {
      clearSession();
      // El aviso de expiración debe seguir visible al volver al formulario.
      if (location.hash !== '#login') { redirectNotice.current = message; location.hash = 'login'; }
    }
    setStatus(message);
  }, [clearSession]);

  useEffect(() => {
    const change = () => { setPage(readRoute()); setStatus(redirectNotice.current); redirectNotice.current = ''; };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (page === 'funciones' || page === 'placas-pawly') document.getElementById(page)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [page]);

  const needsLogin = !session && !publicRoutes.includes(page);
  useEffect(() => { if (needsLogin) location.hash = 'login'; }, [needsLogin]);

  async function logout() {
    if (ending.current) return;
    ending.current = true;
    setSigningOut(true);
    try { await endSession(api); clearSession(); location.hash = 'inicio'; }
    catch (error) { onError(error); }
    finally { ending.current = false; setSigningOut(false); }
  }

  function login(account) {
    setSession(account);
    setStatus('');
    location.hash = 'cuenta';
  }

  function finishAccountAction(message) {
    clearSession();
    redirectNotice.current = message;
    location.hash = 'login';
  }

  function onProfileSaved(user) {
    setSession(active => active && { ...active, user });
    redirectNotice.current = 'Perfil actualizado.';
    location.hash = 'PERFIL';
  }

  const onUnavailable = () => { setStatus('No se pudo conectar con el servicio. Inténtalo más tarde.'); window.scrollTo(0, 0); };
  const common = { api, onError };
  const chrome = { page, session, preview, onUnavailable, status };

  if (homeRoutes.includes(page)) return <PublicLayout {...chrome} mainClass="home-shell"><Home session={session} preview={preview} onUnavailable={onUnavailable} /></PublicLayout>;
  if (page === 'razas') return <PublicLayout {...chrome}><Breeds {...common} api={preview ? catalog : api} /></PublicLayout>;
  if (authRoutes.includes(page) || needsLogin) return <PublicLayout {...chrome} mainClass="auth-shell">
    {preview ? <Empty title="Servicio no disponible">No se pudo conectar con el servicio. Inténtalo más tarde.</Empty> : <Auth key={page} page={needsLogin ? 'login' : page} api={api} publicApi={publicApi} onLogin={login} onFinished={finishAccountAction} />}
  </PublicLayout>;
  if (!session) return <PublicLayout {...chrome}><Info page={page} api={publicApi} preview={preview} /></PublicLayout>;

  // La autorización de interfaz complementa las verificaciones RBAC que hace el servidor.
  const allowed = route => canOpenAccountPage(route, session.menu);
  let body;
  if (!allowed(page)) body = <Empty title="Esta sección no está disponible">Elige una de las opciones habilitadas para tu cuenta.</Empty>;
  else if (page === 'cuenta') body = <AccountHome session={session} onLogout={logout} />;
  else if (page === 'PERFIL') body = <AccountProfile {...common} />;
  else if (page === 'MASCOTAS') body = <Pets {...common} user={session.user} selectPet={id => { setPetId(id); location.hash = 'detalle'; }} />;
  else if (page === 'nueva-mascota') body = <NewPet {...common} user={session.user} />;
  else if (page === 'USUARIOS') body = <Users {...common} />;
  else if (page === 'placas') body = <MyPlaques {...common} />;
  else if (page === 'alertas') body = <LostAlerts {...common} />;
  else if (accountPages.includes(page) || page === 'editar-perfil') body = <AccountSettings key={page} {...common} page={page} onFinished={finishAccountAction} onProfileSaved={onProfileSaved} />;
  else if (infoPages.includes(page)) body = <Info page={page} api={publicApi} preview={preview} />;
  else if (['ACTIVIDAD', 'HISTORIAL', 'CITAS', 'detalle', 'nueva-actividad'].includes(page)) body = <Care {...common} page={page} petId={petId} setPetId={setPetId} allowed={allowed} />;
  else body = <Empty title="Esta sección no está disponible">Elige otra opción de tu cuenta.</Empty>;

  const Layout = page === 'USUARIOS' && allowed(page) ? AdminLayout : AccountLayout;
  return <Layout {...chrome} signingOut={signingOut} onLogout={logout}>{body}</Layout>;
}

export default function App() { return <ErrorBoundary><Pawly /></ErrorBoundary>; }
