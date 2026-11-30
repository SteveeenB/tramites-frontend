// Hallazgo #4: «Aprobar» no se puede deshacer, así que pide confirmación.
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ListaSolicitudesDirector from './ListaSolicitudesDirector';
import { useBandejaDirector } from '../hooks/useBandejaDirector';

jest.mock('../hooks/useBandejaDirector', () => ({ useBandejaDirector: jest.fn() }));

const SOLICITUD = {
  id: 7,
  estado: 'EN_REVISION',
  fechaSolicitud: '2026-11-20',
  costo: 150000,
  estudiante: { nombre: 'Laura Gómez', cedula: '1090000000', programa: 'Maestría en Educación' },
};

const renderLista = (aprobar) => {
  useBandejaDirector.mockReturnValue({
    bandeja: { pendientes: [SOLICITUD], aprobadas: [], rechazadas: [] },
    cargando: false,
    error: null,
    aprobar,
    rechazar: jest.fn(),
    accionEnCurso: null,
    errorAccion: '',
  });
  render(
    <MemoryRouter initialEntries={['/tramites/bandeja-director/pendientes']}>
      <Routes>
        <Route path="/tramites/bandeja-director/:estado" element={<ListaSolicitudesDirector />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('ListaSolicitudesDirector — aprobar', () => {
  test('«Aprobar» pide confirmación y solo aprueba al confirmar', async () => {
    const aprobar = jest.fn().mockResolvedValue();
    renderLista(aprobar);

    fireEvent.click(screen.getAllByRole('button', { name: 'Aprobar' })[0]);

    const dialogo = screen.getByRole('dialog', { name: 'Aprobar solicitud' });
    expect(dialogo).toHaveTextContent(
      '¿Aprobar la solicitud de terminación de materias de Laura Gómez? El estudiante será notificado.',
    );
    expect(aprobar).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }));

    await waitFor(() => expect(aprobar).toHaveBeenCalledWith(7));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  test('«Cancelar» cierra la confirmación sin aprobar', () => {
    const aprobar = jest.fn();
    renderLista(aprobar);

    fireEvent.click(screen.getAllByRole('button', { name: 'Aprobar' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(aprobar).not.toHaveBeenCalled();
  });
});
