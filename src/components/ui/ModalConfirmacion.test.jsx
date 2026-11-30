import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ModalConfirmacion from './ModalConfirmacion';

const renderModal = (props = {}) => {
  const onConfirmar = jest.fn();
  const onCancelar = jest.fn();
  render(
    <ModalConfirmacion
      titulo="Generar acta de grado"
      mensaje={<p>¿Generar el acta de grado de <strong>Israel Bulla Rey</strong>?</p>}
      textoConfirmar="Sí, generar"
      onConfirmar={onConfirmar}
      onCancelar={onCancelar}
      {...props}
    />,
  );
  return { onConfirmar, onCancelar };
};

describe('ModalConfirmacion', () => {
  test('muestra el título y el mensaje', () => {
    renderModal();

    const dialogo = screen.getByRole('dialog', { name: 'Generar acta de grado' });
    expect(dialogo).toHaveTextContent('¿Generar el acta de grado de Israel Bulla Rey?');
  });

  test('«Cancelar» llama a onCancelar y no a onConfirmar', () => {
    const { onConfirmar, onCancelar } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancelar).toHaveBeenCalledTimes(1);
    expect(onConfirmar).not.toHaveBeenCalled();
  });

  test('el botón de confirmar llama a onConfirmar', () => {
    const { onConfirmar, onCancelar } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Sí, generar' }));

    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).not.toHaveBeenCalled();
  });

  test('mientras procesa no se puede confirmar ni cerrar', () => {
    const { onConfirmar, onCancelar } = renderModal({ procesando: true });

    const confirmar = screen.getByRole('button', { name: 'Sí, generar' });
    expect(confirmar).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Cerrar' })).not.toBeInTheDocument();

    fireEvent.click(confirmar);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onConfirmar).not.toHaveBeenCalled();
    expect(onCancelar).not.toHaveBeenCalled();
  });
});
