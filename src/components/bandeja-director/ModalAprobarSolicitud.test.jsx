import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ModalAprobarSolicitud from './ModalAprobarSolicitud';

const renderModal = (tipo) => {
  const onConfirmar = jest.fn();
  const onCancelar = jest.fn();
  render(
    <ModalAprobarSolicitud
      tipo={tipo}
      nombreEstudiante="Laura Gómez"
      procesando={false}
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
    />,
  );
  return { onConfirmar, onCancelar };
};

describe('ModalAprobarSolicitud', () => {
  test('terminación: título y mensaje de terminación de materias', () => {
    renderModal('terminacion');

    expect(screen.getByRole('dialog', { name: 'Aprobar solicitud' })).toHaveTextContent(
      '¿Aprobar la solicitud de terminación de materias de Laura Gómez? El estudiante será notificado.',
    );
    expect(screen.getByRole('button', { name: 'Sí, aprobar' })).toBeInTheDocument();
  });

  test('grado: título y mensaje de solicitud de grado', () => {
    renderModal('grado');

    expect(screen.getByRole('dialog', { name: 'Aprobar solicitud de grado' })).toHaveTextContent(
      '¿Aprobar la solicitud de grado de Laura Gómez? Se habilitará el pago de derechos de grado y se enviarán las solicitudes de paz y salvo.',
    );
    expect(screen.queryByText(/terminación de materias/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sí, aprobar' })).toBeInTheDocument();
  });

  test('«Sí, aprobar» llama a onConfirmar', () => {
    const { onConfirmar, onCancelar } = renderModal('grado');

    fireEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }));

    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).not.toHaveBeenCalled();
  });

  test('«Cancelar» llama a onCancelar', () => {
    const { onConfirmar, onCancelar } = renderModal('terminacion');

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancelar).toHaveBeenCalledTimes(1);
    expect(onConfirmar).not.toHaveBeenCalled();
  });
});
