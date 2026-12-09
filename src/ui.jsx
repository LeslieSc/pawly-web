import { useEffect, useRef, useState } from 'react';
import { publicError } from './accountService.js';
import { PawLoader } from './components/ProfileControls.jsx';

export function Button({ to, children, className = '', onClick, ...props }) {
  return <button type="button" className={className} onClick={to ? () => { location.hash = to; } : onClick} {...props}>{children}</button>;
}
export function Empty({ title, children }) { return <section className="empty"><h3>{title}</h3><p>{children}</p></section>; }
export function Field({ name, label, ...props }) { return <><label htmlFor={name}>{label}</label><input name={name} id={name} {...props} /></>; }
// El bloqueo evita envíos duplicados y el indicador anuncia el estado a lectores de pantalla.
export function Form({ action, onError, children, label, className = '', busyLabel = 'Guardando…', overlay = false }) {
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    submitting.current = true;
    setBusy(true);
    try { await action(values); }
    catch (error) { onError(error); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <form onSubmit={submit} className={className} aria-busy={busy}>
    <fieldset disabled={busy}>{children}<button type="submit" className="primary">{busy ? busyLabel : label}</button></fieldset>
    {overlay && busy && <PawLoader label={busyLabel} overlay />}
  </form>;
}
// Las consultas públicas pueden omitir el aviso de expiración de una sesión.
export function useQuery(api, query, variables, onError) {
  const key = JSON.stringify(variables || {});
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let active = true;
    setResult({ data: null, error: null, loading: true });
    api.query(query, JSON.parse(key)).then(data => {
      if (active) setResult({ data, error: null, loading: false });
    }, error => {
      if (active) { setResult({ data: null, error, loading: false }); if (error.code === 'UNAUTHENTICATED') onError?.(error); }
    });
    return () => { active = false; };
  }, [api, query, key, attempt, onError]);
  return { ...result, retry: () => setAttempt(x => x + 1) };
}
export function QueryState({ result, children }) {
  if (result.loading) return <PawLoader label="Buscando información en Pawly…" />;
  if (result.error) return <><Empty title="No pudimos cargar esta sección">{publicError(result.error)}</Empty><Button className="outline" onClick={result.retry}>Intentar de nuevo</Button></>;
  return children(result.data);
}
