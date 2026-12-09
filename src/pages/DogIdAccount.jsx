import { useState } from 'react';
import { displayDate } from '../date.js';
import { Empty, QueryState, useQuery } from '../ui.jsx';
import { ProfileSwitch } from '../components/ProfileControls.jsx';
import { publicError } from '../accountService.js';
import { AccountHeading } from './Account.jsx';

const plaquesQuery = '{misDogIds{id nombre publicado extraviado urlPublica}}';
const alertsQuery = '{misAlertasExtravios{habilitadas alertas{id nombre fecha urlPublica}}}';
const consentMutation = 'mutation Alertas($habilitadas:Boolean!){configurarAlertasExtravios(habilitadas:$habilitadas)}';

function publishedLink(value) {
  // El enlace proviene del backend, incluido el origen que se imprimió en las placas.
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && /^\/p\/[0-9a-f-]{36}$/i.test(url.pathname)) return url.href;
  } catch { /* Una placa puede no tener aún un enlace público. */ }
  return null;
}

export function MyPlaques({ api, onError }) {
  const result = useQuery(api, plaquesQuery, {}, onError);
  return <><AccountHeading title="Placas QR" description="Consulta el estado de cada placa. Desde Android puedes compartir su código, cambiar los permisos o marcar un extravío." />
    <QueryState result={result}>{({ misDogIds }) => misDogIds.length ? <div className="grid plaque-grid">{misDogIds.map(pet => {
      const link = pet.publicado && publishedLink(pet.urlPublica);
      return <article key={pet.id} className="card">
        <p className="pill">{pet.publicado ? 'Ficha publicada' : 'Ficha privada'}</p><h2>{pet.nombre}</h2>
        {pet.publicado && pet.extraviado && <p className="notice">Mascota extraviada</p>}
        {link && <a className="button outline" href={link}>Abrir ficha pública</a>}
      </article>;
    })}</div> : <Empty title="Todavía no hay mascotas">Añade una mascota a tu Cuenta Pawly para configurar su placa desde Android.</Empty>}</QueryState>
  </>;
}

export function LostAlerts({ api, onError }) {
  const result = useQuery(api, alertsQuery, {}, onError);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function changeConsent(habilitadas) {
    setBusy(true);
    setError('');
    try {
      await api.query(consentMutation, { habilitadas });
      result.retry();
    } catch (failure) {
      if (failure.code === 'UNAUTHENTICATED') onError(failure);
      else setError(publicError(failure));
    } finally { setBusy(false); }
  }

  return <><AccountHeading title="Alertas de extravío" description="Consulta los avisos autorizados de otras familias Pawly." />
    {error && <p className="inline-error" role="alert">{error}</p>}
    <QueryState result={result}>{({ misAlertasExtravios: alerts }) => <>
      <div className="card"><ProfileSwitch icon="bell" title="Activar alertas de extravío" description="Usa la misma preferencia que en Android" checked={alerts.habilitadas} onChange={changeConsent} disabled={busy} /></div>
      {alerts.habilitadas && (alerts.alertas.length ? <section className="card account-card alert-list" aria-label="Avisos de extravío">
        {alerts.alertas.map(alert => {
          const link = publishedLink(alert.urlPublica);
          return <article key={alert.id} className="record row"><div><h3>{alert.nombre}</h3><p>{displayDate(alert.fecha)}</p></div>{link && <a className="button outline" href={link}>Abrir ficha</a>}</article>;
        })}
      </section> : <Empty title="Sin alertas nuevas">Aquí verás avisos emitidos después de habilitar las alertas.</Empty>)}
    </>}</QueryState>
  </>;
}
