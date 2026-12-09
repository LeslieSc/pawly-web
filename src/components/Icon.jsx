// Trazos compartidos para navegación, acciones y estados de Pawly.
const paths = {
  paw: 'M8 9c-1.4 0-2.5-1.3-2.5-3S6.6 3 8 3s2.5 1.3 2.5 3S9.4 9 8 9Zm8 0c-1.4 0-2.5-1.3-2.5-3S14.6 3 16 3s2.5 1.3 2.5 3S17.4 9 16 9ZM4.5 14C3.1 14 2 12.7 2 11s1.1-3 2.5-3S7 9.3 7 11s-1.1 3-2.5 3Zm15 0c-1.4 0-2.5-1.3-2.5-3s1.1-3 2.5-3 2.5 1.3 2.5 3-1.1 3-2.5 3ZM12 12c2 0 2.8 2 4.1 3.2 1.1 1 1.9 2 1.9 3.3 0 1.5-1.1 2.5-2.5 2.5-1.3 0-2.2-.8-3.5-.8s-2.2.8-3.5.8C7.1 21 6 20 6 18.5c0-1.3.8-2.3 1.9-3.3C9.2 14 10 12 12 12Z',
  heart: 'M20.8 8.4c0 4.1-5.1 8-8.8 11-3.7-3-8.8-6.9-8.8-11A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.4Z',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
  qr: 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM21 15v3h-3v3m3 0h-1',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  shield: 'M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Zm-3-10 2 2 4-4',
  sun: 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4L17 7m-10 10-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z',
  book: 'M4 4h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-2H4Zm16 0h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-2h5Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 6 6 6-6 6',
  logout: 'M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m4-4 4-4-4-4m-6 4h10',
  eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18M9.2 6.4A11 11 0 0 1 12 6c6.4 0 10 6 10 6a14 14 0 0 1-3 3.3m-3 1.9a11 11 0 0 1-4 0.8c-6.4 0-10-6-10-6a14 14 0 0 1 3.3-3.6',
  phone: 'M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2Z',
  message: 'M20 11.5a8 8 0 0 1-8 8 8 8 0 0 1-3.4-.7L4 20l1.2-4.6a8 8 0 1 1 14.8-3.9Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  calendar: 'M4 6h16v14H4zM8 3v5m8-5v5M4 10h16',
};

export default function Icon({ name, size = 22 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] || paths.paw} /></svg>;
}

// Android usa este mismo dibujo y aplica el color primario del tema.
export function PawlyMark() {
  return <span className="pawly-mark" aria-hidden="true" />;
}
