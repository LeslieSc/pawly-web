import { LegalDocument } from '../components/LegalDocument.jsx';
import { legalDocuments } from '../legal.js';

const pages = {
  acerca: { title: 'Conoce PawlyApp', text: 'Pawly reúne información sobre tus mascotas, su cartilla digital, sus paseos y sus cuidados. Con Cuenta Pawly puedes consultarlos en Android y en la web.', actions: [['Explorar las funciones', '#funciones'], ['Explorar razas', '#razas']] },
  ayuda: { title: 'Ayuda', text: 'Inicia sesión con el correo que usas en Cuenta Pawly de Android. Para configurar una placa, abre Perfil → Placa QR en la app y elige qué información se puede mostrar.', actions: [['Ir a Cuenta Pawly', '#login'], ['Conocer las placas', '#placas-pawly']] },
};

// Explicación de Dog ID que ya mostraba #privacidad; acompaña al aviso completo, no lo sustituye.
const dogIdPrivacy = 'Una placa publicada muestra solo el nombre, la foto autorizada, el estado de extravío y los canales de contacto habilitados por el tutor. Puedes modificar estos permisos o despublicar la ficha desde Android.';

// La información de ayuda y los documentos legales se pueden consultar sin entrar en la cuenta.
export default function Info({ page, api, preview }) {
  if (Object.hasOwn(legalDocuments, page)) return <>
    <section className="card info-page"><LegalDocument api={api} page={page} preview={preview} /></section>
    {page === 'privacidad' && <section className="card info-page legal-note"><h2>Placas Dog ID</h2><p>{dogIdPrivacy}</p></section>}
  </>;
  const { title, text, actions } = pages[page];
  return <section className="card info-page"><p className="eyebrow">PawlyApp</p><h1>{title}</h1><p>{text}</p>
    {actions && <div className="hero-actions">{actions.map(([label, href]) => <a key={href} className="button outline" href={href}>{label}</a>)}</div>}
  </section>;
}
