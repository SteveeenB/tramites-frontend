import React from 'react';
import { ModalConfirmacion } from '../ui';

// Hallazgo #4: textos de la confirmación previa a «Aprobar» del Director.
const TEXTOS = {
  terminacion: {
    titulo: 'Aprobar solicitud',
    pregunta: '¿Aprobar la solicitud de terminación de materias de',
    consecuencia: 'El estudiante será notificado.',
  },
  grado: {
    titulo: 'Aprobar solicitud de grado',
    pregunta: '¿Aprobar la solicitud de grado de',
    consecuencia: 'Se habilitará el pago de derechos de grado y se enviarán las solicitudes de paz y salvo.',
  },
};

const ModalAprobarSolicitud = ({ tipo, nombreEstudiante, procesando, onConfirmar, onCancelar }) => {
  const textos = TEXTOS[tipo] || TEXTOS.terminacion;

  return (
    <ModalConfirmacion
      titulo={textos.titulo}
      mensaje={(
        <p>
          {textos.pregunta}{' '}
          <strong className="text-gray-900">{nombreEstudiante}</strong>?
          {' '}{textos.consecuencia}
        </p>
      )}
      textoConfirmar="Sí, aprobar"
      procesando={procesando}
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
    />
  );
};

export default ModalAprobarSolicitud;
