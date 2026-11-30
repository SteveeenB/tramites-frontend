import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import SeccionReportes, { construirCsv } from './SeccionReportes';
import { reportesApi } from '../../api/reportesApi';

jest.mock('../../api/reportesApi', () => ({
  reportesApi: { getResumen: jest.fn() },
}));

const pesos = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
    .format(n)
    .replace(/\s/g, ' '); // Testing Library normaliza el espacio duro que usa Intl.

const RESUMEN = {
  desde: '2026-11-01',
  hasta: '2026-11-30',
  metricas: { solicitudesActivas: 47, certificadosEmitidos: 124, solicitudesGrado: 18, ingresos: 6840000 },
  ingresosPorTramite: [
    { tramite: 'Solicitud de Grado', cantidad: 18, total: 5040000 },
    { tramite: 'Terminación de Materias', cantidad: 12, total: 1800000 },
  ],
  tiemposDirector: [
    { director: 'María Director', programa: 'M. Gerencia de Empresas', solicitudes: 23, promedioDias: 2.4 },
  ],
};

describe('SeccionReportes', () => {
  afterEach(() => jest.clearAllMocks());

  test('muestra las métricas y las tablas con los datos del backend', async () => {
    reportesApi.getResumen.mockResolvedValue(RESUMEN);

    render(<SeccionReportes />);

    expect(await screen.findByText('Solicitud de Grado')).toBeInTheDocument();
    expect(screen.getByText('124')).toBeInTheDocument();
    expect(screen.getByText('Terminación de Materias')).toBeInTheDocument();
    expect(screen.getByText('María Director')).toBeInTheDocument();
    expect(screen.getByText('2.4')).toBeInTheDocument();
    // Fila de total: 18 + 12 trámites y el ingreso total (también en la tarjeta).
    expect(screen.getByText('30')).toBeInTheDocument();
    expect(screen.getAllByText(pesos(6840000))).toHaveLength(2);
    expect(screen.queryByText(/vs mes anterior/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeEnabled();
  });

  test('consulta el rango de fechas elegido', async () => {
    reportesApi.getResumen.mockResolvedValue(RESUMEN);
    render(<SeccionReportes />);
    await screen.findByText('Solicitud de Grado');

    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-01-01' } });
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-03-31' } });
    fireEvent.click(screen.getByRole('button', { name: 'Consultar' }));

    await screen.findByText('Solicitud de Grado');
    expect(reportesApi.getResumen).toHaveBeenLastCalledWith('2026-01-01', '2026-03-31');
  });

  test('muestra el estado vacío cuando no hay movimientos', async () => {
    reportesApi.getResumen.mockResolvedValue({
      ...RESUMEN,
      metricas: { solicitudesActivas: 0, certificadosEmitidos: 0, solicitudesGrado: 0, ingresos: 0 },
      ingresosPorTramite: [],
      tiemposDirector: [],
    });

    render(<SeccionReportes />);

    expect(await screen.findByText('No hay movimientos en el periodo seleccionado')).toBeInTheDocument();
    expect(screen.queryByText('Ingresos por trámite')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeDisabled();
  });

  test('muestra el error del backend en español', async () => {
    reportesApi.getResumen.mockRejectedValue(new Error('El rango de fechas no es válido'));

    render(<SeccionReportes />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar el reporte: El rango de fechas no es válido.',
    );
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeDisabled();
  });
});

describe('construirCsv', () => {
  test('incluye BOM, separador ";" y las dos tablas', () => {
    const csv = construirCsv({
      ...RESUMEN,
      ingresosPorTramite: [...RESUMEN.ingresosPorTramite, { tramite: 'Constancia; "especial"', cantidad: 1, total: 100 }],
    });

    expect(csv.startsWith('﻿')).toBe(true);
    const lineas = csv.slice(1).split('\r\n');
    expect(lineas).toContain('Trámite;Cantidad;Total recaudado (COP)');
    expect(lineas).toContain('Solicitud de Grado;18;5040000');
    expect(lineas).toContain('"Constancia; ""especial""";1;100');
    expect(lineas).toContain('Total;31;6840100');
    expect(lineas).toContain('Director;Programa;Solicitudes;Promedio (días)');
    expect(lineas).toContain('María Director;M. Gerencia de Empresas;23;2,4');
  });
});
