import React, { useState } from 'react';
import ModalRechazo from './ModalRechazo';
import ModalAprobarSolicitud from './ModalAprobarSolicitud';

/**
 * Botones «Rechazar» / «Aprobar Solicitud» del detalle de una solicitud del
 * Director, con sus dos modales. Hallazgo #4: aprobar pide confirmación.
 * `onAprobar()` y `onRechazar(id, motivo)` son async; la página decide qué
 * hacer después (p. ej. volver a la lista).
 */
const DecisionSolicitudDetalle = ({ tipo, solicitud, accionEnCurso, onAprobar, onRechazar }) => {
  const [modalRechazo, setModalRechazo] = useState(false);
  const [modalAprobar, setModalAprobar] = useState(false);

  const confirmarAprobacion = async () => {
    await onAprobar();
    setModalAprobar(false);
  };

  const confirmarRechazo = async (id, motivo) => {
    await onRechazar(id, motivo);
    setModalRechazo(false);
  };

  return (
    <>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={!!accionEnCurso}
          onClick={() => setModalRechazo(true)}
          className="rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
        >
          Rechazar
        </button>
        <button
          type="button"
          disabled={!!accionEnCurso}
          onClick={() => setModalAprobar(true)}
          className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
        >
          {accionEnCurso ? 'Procesando…' : 'Aprobar Solicitud'}
        </button>
      </div>

      {modalRechazo && (
        <ModalRechazo
          solicitud={solicitud}
          procesando={!!accionEnCurso}
          onConfirmar={(id, motivo) => { void confirmarRechazo(id, motivo); }}
          onCancelar={() => setModalRechazo(false)}
        />
      )}

      {modalAprobar && (
        <ModalAprobarSolicitud
          tipo={tipo}
          nombreEstudiante={solicitud.estudiante?.nombre}
          procesando={!!accionEnCurso}
          onConfirmar={confirmarAprobacion}
          onCancelar={() => setModalAprobar(false)}
        />
      )}
    </>
  );
};

export default DecisionSolicitudDetalle;
