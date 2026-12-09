import { useEffect, useMemo, useState } from 'react';
import { createApi } from './api.js';
import { Button, Empty, useQuery } from './ui.jsx';

const publicIdPath = /^\/p\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/?$/i;
// La consulta solicita exclusivamente los campos de la ficha pública de Dog ID.
const dogIdQuery = `query FichaPublica($publicId: ID!) {
  publicDogId(publicId: $publicId) { nombre foto extraviado llamada whatsapp }
}`;

function DogIdPhoto({ url, name }) {
  const [failed, setFailed] = useState(false);
  // Una foto ausente o inaccesible se representa con una huellita.
  return url && !failed ? (
    <img className="dog-id-photo" src={url} alt={`Fotografía de ${name}`} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  ) : (
    <div className="dog-id-paw" aria-hidden="true">🐾</div>
  );
}

export function DogIdCard({ dog }) {
  const canContact = Boolean(dog.llamada || dog.whatsapp);
  return (
    <article className="card dog-id-card" aria-labelledby="dog-id-name">
      <DogIdPhoto key={dog.foto} url={dog.foto} name={dog.nombre} />
      <div className="dog-id-details">
        <p className="eyebrow">Ficha de identificación</p>
        <h1 id="dog-id-name">{dog.nombre}</h1>
        {dog.extraviado && (
          <div className="dog-id-lost">
            <p className="pill">Mascota extraviada</p>
            <h2>¡Ayúdame a regresar a casa!</h2>
          </div>
        )}
        <section className="dog-id-contact" aria-labelledby="dog-id-contact-heading">
          <h2 id="dog-id-contact-heading">Contacta a su familia</h2>
          <p>{canContact ? 'Si encontraste a esta mascota, avisa a su familia por una de estas opciones.' : 'La familia no ha habilitado medios de contacto en esta ficha.'}</p>
          {canContact && (
            <div className="dog-id-actions">
              {dog.llamada && <a className="primary" href={dog.llamada}>Llamar</a>}
              {dog.whatsapp && <a className="outline" href={dog.whatsapp} rel="noreferrer">WhatsApp</a>}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}

function DogIdResult({ publicId }) {
  // El cliente público no usa el token ni el menú de Cuenta Pawly.
  const api = useMemo(() => createApi(import.meta.env.VITE_API_URL?.trim()), []);
  const result = useQuery(api, dogIdQuery, { publicId });
  if (result.loading) return <p className="loading" role="status">Buscando la ficha de Pawly…</p>;
  if (result.error) return (
    <Empty title="No pudimos consultar la ficha">
      Inténtalo de nuevo en un momento. <Button className="outline" onClick={result.retry}>Volver a intentar</Button>
    </Empty>
  );
  // El servidor devuelve null para placas inexistentes o que dejaron de publicarse.
  if (!result.data?.publicDogId) return <Empty title="Ficha no disponible">Esta ficha de Pawly no está publicada.</Empty>;
  return <DogIdCard dog={result.data.publicDogId} />;
}

export default function PublicDogId({ pathname }) {
  const publicId = publicIdPath.exec(pathname)?.[1]?.toLowerCase();
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    if (!publicId) return;
    // Al volver a una ficha abierta, consulta si el tutor cambió su publicación.
    const refresh = () => {
      if (document.visibilityState === 'visible') setVisit(previous => previous + 1);
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [publicId]);

  return (
    <>
      <header className="dog-id-header">
        <a className="logo" href="/" aria-label="Pawly inicio"><img src="/assets/pawly-mark.png" alt="" />pawly</a>
      </header>
      <main className="dog-id-page">
        {publicId ? <DogIdResult key={`${publicId}:${visit}`} publicId={publicId} /> : <Empty title="Ficha no disponible">Revisa el enlace de la placa.</Empty>}
        <div className="dog-id-home">
          <p>Cada huellita cuenta</p>
          <a href="/">Conoce Pawly</a>
        </div>
      </main>
    </>
  );
}
