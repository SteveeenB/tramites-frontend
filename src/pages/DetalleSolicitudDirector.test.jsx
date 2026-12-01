// Hallazgo #32: si aprobar falla, el detalle no vuelve a la lista y muestra el error.
import React, { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DetalleSolicitudDirector from './DetalleSolicitudDirector';
import { useBandejaDirector } from '../hooks/useBandejaDirector';

jest.mock('../hooks/useBandejaDirector', () => ({ useBandejaDirector: jest.fn() }));

const SOLICITUD = {
  id: 7,
  estado: 'EN_REVISION',
  fechaSolicitud: '2026-11-20',
  costo: 150000,
  estudiante: { nombre: 'Laura Gómez', cedula: '1090000000', programa: 'Maestría en Educación' },
};

// Simula el hook: `aprobar` devuelve `resultado` y, si falla, guarda el error.
const simularHook = (resultado) => {
  useBandejaDirector.mockImplementation(() => {
    const [errorAccion, setErrorAccion] = useState('');
    return {
      bandeja: { pendientes: [SOLICITUD], aprobadas: [], rechazadas: [] },
      cargando: false,
      aprobar: jest.fn(async () => {
        if (!resultado) setErrorAccion('Error en el servidor. Intenta más tarde.');
        return resultado;
      }),
      rechazar: jest.fn(),
      accionEnCurso: null,
      errorAccion,
    };
  });
};

const renderDetalle = () =>
  render(
    <MemoryRouter initialEntries={['/tramites/bandeja-director/pendientes/7']}>
      <Routes>
        <Route path="/tramites/bandeja-director/:estado/:id" element={<DetalleSolicitudDirector />} />
        <Route path="/tramites/bandeja-director/:estado" element={<p>Lista de solicitudes</p>} />
      </Routes>
    </MemoryRouter>,
  );

const aprobarYConfirmar = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Aprobar Solicitud' }));
  fireEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }));
};

describe('DetalleSolicitudDirector — resultado de aprobar', () => {
  test('si aprobar falla no navega, cierra el modal y muestra el error', async () => {
    simularHook(false);
    renderDetalle();

    aprobarYConfirmar();

    expect(await screen.findByText('Error en el servidor. Intenta más tarde.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.queryByText('Lista de solicitudes')).not.toBeInTheDocument();
  });

  test('si aprobar funciona vuelve a la lista', async () => {
    simularHook(true);
    renderDetalle();

    aprobarYConfirmar();

    expect(await screen.findByText('Lista de solicitudes')).toBeInTheDocument();
  });
});
