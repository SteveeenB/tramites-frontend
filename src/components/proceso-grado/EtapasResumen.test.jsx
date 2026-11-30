// Hallazgo #7: tras la aprobación del Director la Etapa 2 debe explicar que
// falta el acta de terminación de la Unidad de Posgrados.
import React from 'react';
import { render, screen } from '@testing-library/react';
import EtapasResumen from './EtapasResumen';
import { ESTADO_CONFIG } from '../../constants/procesodeGrado';

const TEXTO_ESPERA = 'Se habilita cuando la Unidad de Posgrados genere el acta de terminación';
const TEXTO_BLOQUEADA = 'Se habilita al completar la Etapa 1';

describe('EtapasResumen', () => {
  test('con APROBADA_DIRECTOR indica que falta el acta de Posgrados', () => {
    const { container } = render(
      <EtapasResumen
        etapa1Completada={false}
        etapa2Disponible={false}
        solicitud={{ estado: 'APROBADA_DIRECTOR' }}
        solicitudGrado={null}
      />,
    );

    expect(screen.getByText(TEXTO_ESPERA)).toBeInTheDocument();
    expect(screen.queryByText(TEXTO_BLOQUEADA)).not.toBeInTheDocument();
    // Etapa 1 en curso (ámbar) con su etiqueta, no en verde.
    const etiqueta = screen.getByText(ESTADO_CONFIG.APROBADA_DIRECTOR.label);
    expect(etiqueta).toHaveClass('text-amber-700');
    expect(container.querySelector('.border-green-200')).toBeNull();
  });

  test('con APROBADA y Etapa 2 disponible permite solicitar el grado', () => {
    render(
      <EtapasResumen
        etapa1Completada
        etapa2Disponible
        solicitud={{ estado: 'APROBADA' }}
        solicitudGrado={null}
      />,
    );

    expect(screen.getByText('Ya puedes solicitar tu grado')).toBeInTheDocument();
    expect(screen.getByText(ESTADO_CONFIG.APROBADA.label)).toHaveClass('text-green-700');
  });

  test('sin solicitud ni créditos la Etapa 2 sigue bloqueada', () => {
    render(
      <EtapasResumen
        etapa1Completada={false}
        etapa2Disponible={false}
        solicitud={null}
        solicitudGrado={null}
      />,
    );

    expect(screen.getByText(TEXTO_BLOQUEADA)).toBeInTheDocument();
    expect(screen.queryByText(TEXTO_ESPERA)).not.toBeInTheDocument();
  });

  test('con solicitud de grado muestra el estado de esa solicitud', () => {
    render(
      <EtapasResumen
        etapa1Completada
        etapa2Disponible={false}
        solicitud={{ estado: 'APROBADA' }}
        solicitudGrado={{ estado: 'EN_REVISION' }}
      />,
    );

    expect(screen.getByText(ESTADO_CONFIG.EN_REVISION.label)).toBeInTheDocument();
    expect(screen.queryByText(TEXTO_BLOQUEADA)).not.toBeInTheDocument();
  });
});
