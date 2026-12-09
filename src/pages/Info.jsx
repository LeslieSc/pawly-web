const pages = {
  acerca: { title: 'Conoce PawlyApp', text: 'Pawly reúne información sobre tus mascotas, su cartilla digital, sus paseos y sus cuidados. Con Cuenta Pawly puedes consultarlos en Android y en la web.', actions: [['Explorar las funciones', '#funciones'], ['Ver el proyecto Android', 'https://github.com/LeslieSc/PawlyApp']] },
  ayuda: { title: 'Ayuda', text: 'Inicia sesión con el correo que usas en Cuenta Pawly de Android. Para configurar una placa, abre Perfil → Placa QR en la app y elige qué información se puede mostrar.', actions: [['Ir a Cuenta Pawly', '#login'], ['Conocer las placas', '#placas-pawly']] },
  privacidad: { title: 'Privacidad', text: 'Una placa publicada muestra solo el nombre, la foto autorizada, el estado de extravío y los canales de contacto habilitados por el tutor. Puedes modificar estos permisos o despublicar la ficha desde Android.' },
  terminos: { title: 'Términos y condiciones', text: 'Los términos oficiales estarán disponibles aquí cuando los publique el equipo de PawlyApp.' },
};

// La información de ayuda y privacidad se puede consultar sin entrar en la cuenta.
export default function Info({ page }) {
  const { title, text, actions } = pages[page];
  return <section className="card info-page"><p className="eyebrow">PawlyApp</p><h1>{title}</h1><p>{text}</p>
    {actions && <div className="hero-actions">{actions.map(([label, href]) => <a key={href} className="button outline" href={href}>{label}</a>)}</div>}
  </section>;
}
