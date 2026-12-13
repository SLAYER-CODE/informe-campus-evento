import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventForm from '../components/events/EventForm.jsx';
import { EMPTY_EVENT } from '../utils/constants.js';
import { renderWithProviders } from './render.jsx';

const validValues = {
  title: 'Seminario de Inteligencia Artificial',
  type: 'Seminario',
  description: 'Casos de aplicación de IA.',
  date: '2026-10-15',
  startTime: '10:00',
  endTime: '12:00',
  location: 'Auditorio A',
  modality: 'Presencial',
  capacity: 100,
  speaker: 'Dr. Andrés Kobayashi',
};

describe('EventForm', () => {
  test('muestra errores de validación cuando faltan datos', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    renderWithProviders(<EventForm initialValues={EMPTY_EVENT} onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /guardar evento/i }));

    expect(screen.getByText(/al menos 3 caracteres/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('envía los datos cuando el formulario es válido', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    renderWithProviders(<EventForm initialValues={validValues} onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /guardar evento/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: validValues.title }));
  });
});
