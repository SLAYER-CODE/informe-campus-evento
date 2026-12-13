import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ParticipantForm from '../components/participants/ParticipantForm.jsx';
import { EMPTY_PARTICIPANT } from '../utils/constants.js';
import { renderWithProviders } from './render.jsx';

const validValues = {
  name: 'Rocío Paredes',
  email: 'rocio.paredes@uc.edu.pe',
  documentId: '76789012',
  role: 'Estudiante',
  program: 'Derecho',
  phone: '967890123',
};

describe('ParticipantForm', () => {
  test('muestra errores cuando el formulario está vacío', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    renderWithProviders(
      <ParticipantForm initialValues={EMPTY_PARTICIPANT} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByRole('button', { name: /guardar participante/i }));

    expect(screen.getByText(/al menos 3 caracteres/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('envía los datos de un participante válido', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    renderWithProviders(<ParticipantForm initialValues={validValues} onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /guardar participante/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: validValues.email }),
    );
  });
});
