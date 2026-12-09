import { useEffect, useRef, useState } from 'react';
import { displayDate } from '../date.js';
import { legalDocuments, legalParagraphs, legalQuery } from '../legal.js';
import { publicError } from '../accountService.js';
import { Button, Empty, useQuery } from '../ui.jsx';
import { PawLoader } from './ProfileControls.jsx';

export function LegalArticle({ document, titleId }) {
  return <article className="legal-document">
    <p className="eyebrow">Documento legal de Pawly</p>
    <h1 id={titleId}>{document.titulo}</h1>
    <p className="legal-meta muted">Versión {document.version}{document.fechaActualizacion && ` · Actualizado el ${displayDate(document.fechaActualizacion)}`}</p>
    <div className="legal-body">{legalParagraphs(document.contenido).map((text, index) => <p key={index}>{text}</p>)}</div>
  </article>;
}

const unavailable = <Empty title="Documento no disponible">Este documento no se puede consultar en esta versión del sitio.</Empty>;

function RemoteLegalDocument({ api, tipo, titleId }) {
  // Cada vez que se monta, la pantalla consulta la versión vigente en MongoDB.
  const result = useQuery(api, legalQuery, { tipo });
  if (result.loading) return <PawLoader label="Cargando documento…" />;
  if (result.error?.code === 'CONFIGURATION') return unavailable;
  if (result.error) return <><Empty title="No pudimos cargar el documento">{publicError(result.error)}</Empty><Button className="outline" onClick={result.retry}>Intentar de nuevo</Button></>;
  if (!result.data.documentoLegal) return <Empty title="Documento aún no publicado">Pawly todavía no ha publicado este documento. Vuelve a consultarlo más tarde.</Empty>;
  return <LegalArticle document={result.data.documentoLegal} titleId={titleId} />;
}

// Pantalla reutilizable: recibe la ruta (terminos o privacidad) y muestra ese documento.
export function LegalDocument({ api, page, preview, titleId }) {
  const { tipo } = legalDocuments[page];
  return preview ? unavailable : <RemoteLegalDocument key={tipo} api={api} tipo={tipo} titleId={titleId} />;
}

// En el registro el documento se abre encima del formulario, que permanece montado con lo ya escrito.
export function LegalLinks({ api, intro = 'Consulta los' }) {
  const [page, setPage] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (page && element && !element.open) element.showModal?.();
  }, [page]);
  const open = target => event => { event.preventDefault(); setPage(target); };
  return <>
    <p className="legal-links muted">{intro} <a href="#terminos" onClick={open('terminos')}>{legalDocuments.terminos.label}</a> y el <a href="#privacidad" onClick={open('privacidad')}>{legalDocuments.privacidad.label}</a> de Pawly.</p>
    {page && <dialog ref={dialog} className="legal-dialog" aria-labelledby="legal-dialog-title" onClose={() => setPage(null)}>
      <div className="legal-dialog-bar"><button type="button" className="outline" onClick={() => dialog.current?.close()}>Volver al registro</button></div>
      <LegalDocument api={api} page={page} titleId="legal-dialog-title" />
    </dialog>}
  </>;
}
