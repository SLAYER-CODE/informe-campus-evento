import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { renderWithProviders } from './render.jsx';

test('ConfirmDialog ejecuta las acciones de confirmar y cerrar', async () => {
  const user = userEvent.setup();
  const onConfirm = jest.fn();
  const onClose = jest.fn();

  renderWithProviders(
    <ConfirmDialog
      open
      title="Eliminar evento"
      message="¿Desea continuar?"
      confirmLabel="Eliminar"
      onConfirm={onConfirm}
      onClose={onClose}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'Eliminar' }));
  expect(onConfirm).toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: /cancelar/i }));
  expect(onClose).toHaveBeenCalled();
});
