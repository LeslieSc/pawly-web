// Documentos legales servidos por BDpawlyapp desde MongoDB. La web no guarda copias del texto.
export const legalDocuments = {
  terminos: { tipo: 'TERMINOS_CONDICIONES', label: 'Términos y condiciones' },
  privacidad: { tipo: 'AVISO_PRIVACIDAD', label: 'Aviso de privacidad' },
};

export const legalQuery = `query DocumentoLegal($tipo: TipoDocumentoLegal!) {
  documentoLegal(tipo: $tipo) { tipo titulo contenido version fechaActualizacion }
}`;

// Una línea en blanco separa párrafos; los saltos simples se conservan dentro del párrafo.
export function legalParagraphs(text = '') {
  return text.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/).map(part => part.trim()).filter(Boolean);
}
