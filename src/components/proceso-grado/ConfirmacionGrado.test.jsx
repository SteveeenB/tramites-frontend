// Hallazgo #28: en el paso 2 las dependencias se muestran con nombre legible.
import React from 'react';
import { render, screen } from '@testing-library/react';
import ConfirmacionGrado from './ConfirmacionGrado';
import { getEstadoPazYSalvos } from '../../api/pazYSalvoApi';

jest.mock('../../api/pazYSalvoApi', () => ({ getEstadoPazYSalvos: jest.fn() }));

test('el paso 2 muestra «Unidad de Posgrados» y no el código POSGRADOS', async () => {
  getEstadoPazYSalvos.mockResolvedValue({
    total: 3,
    aprobados: 1,
    rechazados: 0,
    pendientes: 2,
    todosAprobados: false,
    detalle: [
      { id: 1, tipoDependencia: 'DIRECTOR_PROGRAMA', estado: 'APROBADO' },
      { id: 2, tipoDependencia: 'POSGRADOS', estado: 'PENDIENTE' },
      { id: 3, tipoDependencia: 'BIBLIOTECA', estado: 'PENDIENTE' },
    ],
  });

  render(
    <ConfirmacionGrado
      solicitudGrado={{ id: 5, estadoPagoGrado: 'APROBADO', fechaDecision: '2026-11-20' }}
    />,
  );

  expect(await screen.findByText('Unidad de Posgrados')).toBeInTheDocument();
  expect(screen.getByText('Director de Programa')).toBeInTheDocument();
  expect(screen.getByText('BIBLIOTECA')).toBeInTheDocument();
  expect(screen.queryByText('POSGRADOS')).not.toBeInTheDocument();
});
