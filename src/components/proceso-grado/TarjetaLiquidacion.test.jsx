// Hallazgo #8: una vez confirmado el pago la tarjeta no debe seguir pidiendo
// que el estudiante pague.
import React from 'react';
import { render, screen } from '@testing-library/react';
import TarjetaLiquidacion from './TarjetaLiquidacion';

jest.mock('./ModalPagoPSE', () => () => null);

const INSTRUCCIONES =
  'Realiza el pago en la ventanilla de Tesorería o por PSE antes de la fecha límite.';

const crearSolicitud = (estado) => ({
  estado,
  tipo: 'TERMINACION',
  fechaSolicitud: '2026-11-23',
  liquidacion: {
    concepto: 'Trámite de Terminación de Materias',
    valor: 150000,
    fechaLimite: '2026-12-07',
    instrucciones: INSTRUCCIONES,
  },
});

describe('TarjetaLiquidacion', () => {
  test('PENDIENTE_PAGO muestra valor a pagar, fecha límite, instrucciones y el botón de pago', () => {
    render(<TarjetaLiquidacion solicitud={crearSolicitud('PENDIENTE_PAGO')} />);

    expect(screen.getByText('Valor a pagar')).toBeInTheDocument();
    expect(screen.getByText('Fecha límite de pago')).toBeInTheDocument();
    expect(screen.getByText(INSTRUCCIONES)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar al pago/ })).toBeInTheDocument();
    expect(screen.queryByText(/Pago confirmado/)).not.toBeInTheDocument();
  });

  test('EN_REVISION muestra el pago confirmado y oculta los datos de cobro', () => {
    render(<TarjetaLiquidacion solicitud={crearSolicitud('EN_REVISION')} />);

    expect(screen.getByText('Valor pagado')).toBeInTheDocument();
    expect(
      screen.getByText('Pago confirmado. Tu solicitud está en revisión por el Director de programa.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Valor a pagar')).not.toBeInTheDocument();
    expect(screen.queryByText('Fecha límite de pago')).not.toBeInTheDocument();
    expect(screen.queryByText(INSTRUCCIONES)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Continuar al pago/ })).not.toBeInTheDocument();
  });

  test('APROBADA_DIRECTOR avisa que falta el acta de la Unidad de Posgrados', () => {
    render(<TarjetaLiquidacion solicitud={crearSolicitud('APROBADA_DIRECTOR')} />);

    expect(screen.getByText('Valor pagado')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Pago confirmado. El Director aprobó tu solicitud; falta que la Unidad de Posgrados genere el acta de terminación.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Fecha límite de pago')).not.toBeInTheDocument();
  });

  test('APROBADA muestra solo «Pago confirmado.»', () => {
    render(<TarjetaLiquidacion solicitud={crearSolicitud('APROBADA')} />);

    expect(screen.getByText('Pago confirmado.')).toBeInTheDocument();
  });
});
