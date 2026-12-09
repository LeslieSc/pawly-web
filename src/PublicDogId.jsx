import { useEffect, useMemo, useState } from 'react';
import { createApi } from './api.js';
import { Button, Empty, useQuery } from './ui.jsx';
import { PublicLayout } from './layouts.jsx';
import Icon, { PawlyMark } from './components/Icon.jsx';
import { PawLoader } from './components/ProfileControls.jsx';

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
    <div className="dog-id-paw" aria-hidden="true"><PawlyMark /></div>
  );
}

export function DogIdCard({ dog }) {
  const canContact = Boolean(dog.llamada || dog.whatsapp);
  return (
    <article className={`card dog-id-card${dog.extraviado ? ' dog-id-card--lost' : ''}`} aria-labelledby="dog-id-name">
      <div className="dog-id-kicker">
        <p className="eyebrow"><PawlyMark /> Ficha de identificación</p>
        {dog.extraviado && <p className="pill"><Icon name="bell" size={15} /> Mascota extraviada</p>}
      </div>
      <DogIdPhoto key={dog.foto} url={dog.foto} name={dog.nombre} />
      <div className="dog-id-details">
        <h1 id="dog-id-name">{dog.nombre}</h1>
        {dog.extraviado && <h2 className="dog-id-lost">¡Ayúdame a regresar a casa!</h2>}
        <section className="dog-id-contact" aria-labelledby="dog-id-contact-heading">
          <h2 id="dog-id-contact-heading">Contacta a su familia</h2>
          <p>{canContact ? 'Si encontraste a esta mascota, avisa a su familia por una de estas opciones.' : 'La familia no ha habilitado medios de contacto en esta ficha.'}</p>
          {canContact && (
            <div className="dog-id-actions">
              {dog.llamada && <a className="button primary" href={dog.llamada}><Icon name="phone" size={18} /> Llamar</a>}
              {dog.whatsapp && <a className="button outline" href={dog.whatsapp} rel="noreferrer"><Icon name="message" size={18} /> WhatsApp</a>}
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
  if (result.loading) return <PawLoader label="Buscando la ficha de Pawly…" />;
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
    // El layout público comparte el tema y excluye las acciones de cuenta en la ficha.
    <PublicLayout fromPlate mainClass="dog-id-page">
      {publicId ? <DogIdResult key={`${publicId}:${visit}`} publicId={publicId} /> : <Empty title="Ficha no disponible">Revisa el enlace de la placa.</Empty>}
      <div className="dog-id-home"><p>Cada huellita cuenta</p><a className="button outline" href="/">Conoce PawlyApp <Icon name="arrow" size={18} /></a></div>
    </PublicLayout>
  );
}
