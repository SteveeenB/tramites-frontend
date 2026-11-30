import React from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Boton from './Boton';
import Modal from './Modal';

/**
 * Confirmación previa a una acción que no se puede deshacer (aprobar,
 * generar un acta…). Mientras `procesando` es true no se puede cerrar
 * (sin Esc, clic fuera ni «Cancelar») ni volver a confirmar.
 */
const ModalConfirmacion = ({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  onConfirmar,
  onCancelar,
  procesando = false,
  variante = 'exito',
}) => (
  <Modal
    titulo={titulo}
    tamano="sm"
    onCerrar={procesando ? undefined : onCancelar}
    pie={(
      <>
        <Boton variante="secundario" onClick={onCancelar} disabled={procesando}>Cancelar</Boton>
        {/* onConfirmar suele ser async y maneja sus propios errores. */}
        <Boton variante={variante} onClick={() => { void onConfirmar(); }} cargando={procesando}>
          {textoConfirmar}
        </Boton>
      </>
    )}
  >
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <ExclamationTriangleIcon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="text-sm text-gray-600">{mensaje}</div>
    </div>
  </Modal>
);

export default ModalConfirmacion;
