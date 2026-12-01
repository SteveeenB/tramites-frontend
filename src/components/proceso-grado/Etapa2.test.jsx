// Hallazgo #27: el tipo de proyecto se muestra con su nombre (con tildes), no
// transformando el código del backend.
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Etapa2 from './Etapa2';

test('muestra el tipo de proyecto con su nombre visible', () => {
  render(
    <MemoryRouter>
      <Etapa2
        etapa2Disponible
        solicitudGrado={{
          estado: 'EN_REVISION',
          fechaSolicitud: '2026-11-17',
          tituloProyecto: 'Analítica del aprendizaje',
          tipoProyecto: 'INVESTIGACION',
        }}
      />
    </MemoryRouter>,
  );

  expect(screen.getByText('Trabajo de Investigación')).toBeInTheDocument();
  expect(screen.queryByText('Investigacion')).not.toBeInTheDocument();
});
