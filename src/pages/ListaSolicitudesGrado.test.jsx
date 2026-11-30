import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import ListaSolicitudesGrado from './ListaSolicitudesGrado';
import { useBandejaGrado } from '../hooks/useBandejaGrado';

jest.mock('../hooks/useBandejaGrado', () => ({ useBandejaGrado: jest.fn() }));

const SOLICITUD = {
  id: 13,
  estado: 'EN_REVISION',
  fechaSolicitud: '2026-11-17',
  costo: 280000,
  documentosCargados: 3,
  documentosRequeridos: 3,
  estudiante: {
    nombre: 'Israel Bulla Rey',
    cedula: '1127339958',
    programa: 'Maestría en TIC aplicadas a la Educación',
    creditosAprobados: 48,
    creditosRequeridos: 48,
  },
};

const RutaActual = () => <p data-testid="ruta">{useLocation().pathname}</p>;

const renderLista = (aprobar = jest.fn()) => {
  useBandejaGrado.mockReturnValue({
    bandeja: { pendientes: [SOLICITUD], aprobadas: [], rechazadas: [] },
    cargando: false,
    error: null,
    aprobar,
    rechazar: jest.fn(),
    accionEnCurso: null,
    errorAccion: '',
  });
  render(
    <MemoryRouter initialEntries={['/tramites/bandeja-director/grado/pendientes']}>
      <Routes>
        <Route path="/tramites/bandeja-director/grado/:estado" element={<ListaSolicitudesGrado />} />
        <Route path="*" element={<RutaActual />} />
      </Routes>
    </MemoryRouter>,
  );
  return { aprobar };
};

describe('ListaSolicitudesGrado', () => {
  test('muestra Créditos y Docs (no Valor) y «Ver» abre el detalle de grado', () => {
    renderLista();

    expect(screen.getByRole('columnheader', { name: 'Créditos' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Docs' })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Valor' })).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Ver' })[0]);

    expect(screen.getByTestId('ruta')).toHaveTextContent('/tramites/bandeja-director/grado/pendientes/13');
  });

  test('«Aprobar» abre la confirmación con el texto de grado', () => {
    const { aprobar } = renderLista();

    fireEvent.click(screen.getAllByRole('button', { name: 'Aprobar' })[0]);

    expect(screen.getByRole('dialog', { name: 'Aprobar solicitud de grado' })).toHaveTextContent(
      '¿Aprobar la solicitud de grado de Israel Bulla Rey? Se habilitará el pago de derechos de grado y se enviarán las solicitudes de paz y salvo.',
    );
    expect(aprobar).not.toHaveBeenCalled();
  });
});
