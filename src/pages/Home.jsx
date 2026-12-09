import Icon, { PawlyMark } from '../components/Icon.jsx';

const features = [
  { icon: 'heart', tone: 'pink', title: 'Salud y cartilla digital', text: 'Consulta el historial, las vacunas y las citas de cada mascota desde su perfil.' },
  { icon: 'activity', tone: 'green', title: 'Paseos y actividad', text: 'Revisa sus paseos y su actividad. Usa la app Android para registrar rutas y pasos con el teléfono.' },
  { icon: 'book', tone: 'yellow', title: 'Explorar razas', text: 'Conoce sus características, el nivel de energía y los cuidados que pueden necesitar.', href: '#razas', action: 'Explorar razas' },
  { icon: 'bell', tone: 'purple', title: 'Alertas de extravío', text: 'Activa las alertas desde tu Cuenta Pawly y consulta los avisos disponibles.' },
];

export default function Home({ session, preview, onUnavailable }) {
  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <p className="eyebrow hero-label"><PawlyMark /> Cuidado para tu mascota</p>
        <h1 id="home-title">Pequeños cuidados.<br /><em>Grandes momentos.</em></h1>
        <p>Con Pawly puedes conocer mejor a tu mascota, acompañar sus paseos y tener a mano sus cuidados. Todo desde la misma cuenta en Android y en la web.</p>
        <div className="hero-actions">
          {preview ? <button type="button" className="primary" onClick={onUnavailable}>Empezar juntos <Icon name="arrow" size={18} /></button> : <a className="button primary" href={session ? '#cuenta' : '#registro'}>{session ? 'Mi Cuenta Pawly' : 'Empezar juntos'} <Icon name="arrow" size={18} /></a>}
          <a href="#funciones" className="button outline">Conoce PawlyApp</a>
        </div>
      </div>
      <div className="hero-visual"><img fetchPriority="high" src="/assets/dog-hero.png" alt="Un golden retriever al aire libre" /></div>
    </section>

    <section id="funciones" className="home-features" aria-labelledby="features-title">
      <div className="section-heading"><p className="eyebrow">Tu familia Pawly</p><h2 id="features-title">Todo lo que necesitan, más cerca de ti.</h2></div>
      <div className="features">
        {features.map(({ icon, tone, title, text, href, action }) => <article key={title} className="card feature-card">
          <span className={`feature-icon ${tone}`}><Icon name={icon} size={24} /></span>
          <h3>{title}</h3><p>{text}</p>{href && <a className="text-link" href={href}>{action}<Icon name="arrow" size={16} /></a>}
        </article>)}
      </div>
    </section>

    <section id="placas-pawly" className="home-id" aria-labelledby="home-dog-id">
      <span className="home-id-symbol"><Icon name="qr" size={42} /></span>
      <div><p className="eyebrow">Placa QR Pawly</p><h2 id="home-dog-id">Cada huellita cuenta.</h2><p>Quien encuentre a tu mascota puede escanear su placa y abrir la ficha pública. Tú decides qué foto y opciones de contacto aparecen.</p></div>
      <a className="button" href={session ? '#cuenta' : '#ayuda'}>{session ? 'Ir a mi cuenta' : 'Cómo funciona'} <Icon name="arrow" size={18} /></a>
    </section>

    {/* La imagen procede de una captura del APK de Android, sin datos de una cuenta. */}
    <section className="card home-android" aria-labelledby="home-android-title">
      <div><p className="eyebrow">PawlyApp para Android</p><h2 id="home-android-title">Llévalos contigo.</h2>
        <p>Registra tus paseos con el teléfono, consulta los cuidados de tu mascota y comparte su placa QR desde la app.</p>
        <a className="button outline" href="https://github.com/LeslieSc/PawlyApp">Conoce la app Android <Icon name="arrow" size={17} /></a>
      </div>
      <figure className="android-preview"><img loading="lazy" width="1080" height="2400" src="/assets/android-inicio.webp" alt="Pantalla real de bienvenida de PawlyApp en Android" /></figure>
    </section>
  </>;
}
