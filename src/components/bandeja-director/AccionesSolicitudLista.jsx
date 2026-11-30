import React from 'react';
import { EyeIcon } from './icons';

/**
 * Botones «Aprobar», «Rechazar» y «Ver» de una fila de las listas del Director
 * (terminación y grado). `movil` usa la variante de la tarjeta móvil.
 * Los callbacks reciben la solicitud.
 */
const AccionesSolicitudLista = ({
  solicitud,
  conAcciones,
  accionEnCurso,
  onAprobar,
  onRechazar,
  onVer,
  movil = false,
}) => {
  const procesando = accionEnCurso === solicitud.id;
  const ancho = movil ? 'flex-1 ' : '';
  const textoProcesando = movil ? 'Proc…' : 'Procesando…';

  return (
    <>
      {conAcciones && (
        <>
          <button
            type="button"
            disabled={procesando}
            onClick={() => onAprobar(solicitud)}
            className={`${ancho}rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {procesando ? textoProcesando : 'Aprobar'}
          </button>
          <button
            type="button"
            disabled={procesando}
            onClick={() => onRechazar(solicitud)}
            className={`${ancho}rounded-lg bg-primario px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primario-hover disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Rechazar
          </button>
        </>
      )}
      <button
        type="button"
        onClick={() => onVer(solicitud)}
        className={`flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50${movil ? '' : ' hover:text-gray-900'}`}
      >
        <EyeIcon className="h-3.5 w-3.5" />
        Ver
      </button>
    </>
  );
};

export default AccionesSolicitudLista;
