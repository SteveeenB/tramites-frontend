// Agrupación de la bandeja: APROBADA_POSGRADOS cuenta como aprobada y EN_REVISION como en proceso.
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BandejaPosgrados from './BandejaPosgrados';
import { solicitudesApi } from '../api/solicitudesApi';
import { useAuth } from '../hooks/useAuth';

jest.mock('../api/solicitudesApi', () => ({
  solicitudesApi: { getBandejaPosgrados: jest.fn() },
}));
jest.mock('../hooks/useAuth', () => ({ useAuth: jest.fn() }));

const solicitud = (id, estado) => ({ id, estado, fechaSolicitud: '2026-11-20' });

const renderBandeja = (terminacion) => {
  useAuth.mockReturnValue({ usuario: { cedula: '1090000000', rol: 'POSGRADOS' } });
  solicitudesApi.getBandejaPosgrados.mockResolvedValue({ terminacion, grado: [] });
  render(<MemoryRouter><BandejaPosgrados /></MemoryRouter>);
};

describe('BandejaPosgrados — secciones', () => {
  test('APROBADA_POSGRADOS aparece en Aprobadas', async () => {
    renderBandeja([solicitud(1, 'APROBADA_POSGRADOS')]);

    expect(await screen.findByRole('button', { name: /Aprobadas/ })).toHaveTextContent(/Aprobadas\s*1\s*solicitud/);
    expect(screen.getByRole('button', { name: /En Proceso/ })).toHaveTextContent(/En Proceso\s*0\s*solicitud/);
  });

  test('EN_REVISION aparece en En Proceso', async () => {
    renderBandeja([solicitud(2, 'EN_REVISION')]);

    expect(await screen.findByRole('button', { name: /En Proceso/ })).toHaveTextContent(/En Proceso\s*1\s*solicitud/);
    expect(screen.getByRole('button', { name: /Aprobadas/ })).toHaveTextContent(/Aprobadas\s*0\s*solicitud/);
  });
});
