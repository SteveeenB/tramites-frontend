import { useState } from 'react';

/**
 * Hallazgo #4: estado de la confirmación previa a «Aprobar» en las listas del
 * Director. `aprobar` (de useBandejaDirector / useBandejaGrado) ya captura el
 * error en `errorAccion`, así que el modal se cierra al terminar en ambos casos.
 */
export const useConfirmarAprobacion = (aprobar) => {
  const [solicitudAAprobar, setSolicitudAAprobar] = useState(null);

  const pedirAprobacion = (solicitud) => setSolicitudAAprobar(solicitud);
  const cancelarAprobacion = () => setSolicitudAAprobar(null);
  const confirmarAprobacion = async () => {
    await aprobar(solicitudAAprobar.id);
    setSolicitudAAprobar(null);
  };

  return { solicitudAAprobar, pedirAprobacion, cancelarAprobacion, confirmarAprobacion };
};
