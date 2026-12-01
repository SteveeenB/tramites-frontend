// Hallazgo #24: «Fecha de expedición» usa fechaExpedicion (ya formateada por el
// backend) y, si no viene, fechaAprobacion.
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VerificarCertificado from './VerificarCertificado';
import { solicitudesApi } from '../api/solicitudesApi';

jest.mock('../api/solicitudesApi', () => ({
  solicitudesApi: { verificarCertificado: jest.fn() },
}));

const RESULTADO = {
  valido: true,
  nombre: 'Laura Gómez',
  cedula: '1090000000',
  programa: 'Maestría en Educación',
  codigo: 'UFPS-TM-55-0010',
};

const renderConCodigo = () =>
  render(
    <MemoryRouter initialEntries={['/verificar?codigo=UFPS-TM-55-0010']}>
      <VerificarCertificado />
    </MemoryRouter>,
  );

describe('VerificarCertificado — fecha de expedición', () => {
  test('muestra fechaExpedicion cuando el backend la envía', async () => {
    solicitudesApi.verificarCertificado.mockResolvedValue({
      ...RESULTADO,
      fechaExpedicion: '29 de noviembre de 2026',
      fechaAprobacion: '2026-11-20',
    });

    renderConCodigo();

    expect(await screen.findByText('29 de noviembre de 2026')).toBeInTheDocument();
    expect(screen.queryByText('2026-11-20')).not.toBeInTheDocument();
  });

  test('sin ninguna de las dos fechas muestra «—»', async () => {
    solicitudesApi.verificarCertificado.mockResolvedValue(RESULTADO);

    renderConCodigo();

    const etiqueta = await screen.findByText('Fecha de expedición');
    expect(etiqueta.nextElementSibling).toHaveTextContent('—');
  });
});
