import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import DecisionSolicitudDetalle from './DecisionSolicitudDetalle';

const SOLICITUD = { id: 9, estado: 'EN_REVISION', estudiante: { nombre: 'Laura Gómez' } };

const renderDecision = () => {
  const onAprobar = jest.fn().mockResolvedValue();
  const onRechazar = jest.fn().mockResolvedValue();
  render(
    <DecisionSolicitudDetalle
      tipo="grado"
      solicitud={SOLICITUD}
      accionEnCurso={null}
      onAprobar={onAprobar}
      onRechazar={onRechazar}
    />,
  );
  return { onAprobar, onRechazar };
};

describe('DecisionSolicitudDetalle', () => {
  test('«Aprobar Solicitud» abre la confirmación de grado y aprueba al confirmar', async () => {
    const { onAprobar } = renderDecision();

    fireEvent.click(screen.getByRole('button', { name: 'Aprobar Solicitud' }));

    expect(screen.getByRole('dialog', { name: 'Aprobar solicitud de grado' })).toHaveTextContent(
      '¿Aprobar la solicitud de grado de Laura Gómez? Se habilitará el pago de derechos de grado y se enviarán las solicitudes de paz y salvo.',
    );
    expect(onAprobar).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }));

    await waitFor(() => expect(onAprobar).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  test('«Rechazar» abre ModalRechazo y envía el id y el motivo', async () => {
    const { onAprobar, onRechazar } = renderDecision();

    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

    expect(screen.getByRole('dialog', { name: 'Rechazar solicitud' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Motivo del rechazo/), { target: { value: 'Faltan créditos' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar rechazo' }));

    await waitFor(() => expect(onRechazar).toHaveBeenCalledWith(9, 'Faltan créditos'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onAprobar).not.toHaveBeenCalled();
  });
});
