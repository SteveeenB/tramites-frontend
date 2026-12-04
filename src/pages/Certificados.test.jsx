// Recibos PENDIENTE_PAGO con fecha de vencimiento ya pasada se muestran como vencidos.
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Certificados from './Certificados';
import { apiClient } from '../api/apiClient';
import { useAuth } from '../hooks/useAuth';

jest.mock('../api/apiClient', () => ({
  apiClient: jest.fn(),
  downloadApiClient: jest.fn(),
}));
jest.mock('../hooks/useAuth', () => ({ useAuth: jest.fn() }));
jest.mock('../components/layout/PanelLayout', () => ({ children }) => <div>{children}</div>);

const TIPOS = [{ codigo: 'CERT_NOTAS', label: 'Certificado de Notas', precioDigital: 20000 }];

const recibo = (extra) => ({
  id: 1,
  tipoCertificado: 'CERT_NOTAS',
  modalidadEnvio: 'DIGITAL',
  fechaSolicitud: '2026-11-20',
  costo: 20000,
  estado: 'PENDIENTE_PAGO',
  ...extra,
});

const renderConHistorial = (historial) => {
  useAuth.mockReturnValue({ usuario: { cedula: '1090000000', rol: 'ESTUDIANTE' } });
  apiClient.mockImplementation(async (ruta) => (ruta === '/certificados/tipos' ? TIPOS : historial));
  render(<MemoryRouter><Certificados /></MemoryRouter>);
};

describe('Certificados — recibos vencidos por fecha', () => {
  test('un recibo vencido por fecha muestra «Vencida» y no ofrece Pagar ni Recibo', async () => {
    renderConHistorial([recibo({ fechaVencimientoPago: '2000-01-01' })]);

    expect((await screen.findAllByText('Vencida')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Pagar' })).not.toBeInTheDocument();
    // Solo el botón «Recibo» de la fila; «Generar Recibo de Pago» es el formulario de arriba.
    expect(screen.queryByRole('button', { name: 'Recibo' })).not.toBeInTheDocument();
    expect(screen.queryByText('Pendiente de pago')).not.toBeInTheDocument();
  });

  test('un recibo vigente sigue mostrando Pagar y bloquea una nueva solicitud', async () => {
    renderConHistorial([recibo({ fechaVencimientoPago: '2999-12-31' })]);

    expect((await screen.findAllByText('Pendiente de pago')).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Pagar' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Ya tienes una solicitud vigente' })).toBeDisabled();
  });

  test('un recibo vencido por fecha sigue bloqueando una nueva solicitud hasta que el backend lo marque como vencido', async () => {
    renderConHistorial([recibo({ fechaVencimientoPago: '2000-01-01' })]);

    await screen.findAllByText('Vencida');
    // El backend (CertificadoService) aún lo considera vigente hasta que se intente pagar.
    expect(screen.getByRole('button', { name: 'Ya tienes una solicitud vigente' })).toBeDisabled();
  });
});
