import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventCard from '../components/events/EventCard.jsx';
import { renderWithProviders } from './render.jsx';

const event = {
  id: 'evt_1',
  title: 'Taller de Desarrollo Web con React',
  description: 'Taller práctico de componentes y hooks.',
  type: 'Taller',
  status: 'Programado',
  date: '2026-04-22',
  startTime: '15:00',
  endTime: '18:00',
  location: 'Laboratorio B-204',
  modality: 'Presencial',
  capacity: 30,
  enrolledCount: 12,
  speaker: 'Ing. Marco Salazar',
};

describe('EventCard', () => {
  test('muestra la información principal del evento', () => {
    renderWithProviders(<EventCard event={event} />);

    expect(screen.getByText(event.title)).toBeInTheDocument();
    expect(screen.getByText('Programado')).toBeInTheDocument();
    expect(screen.getByText(/12 \/ 30/)).toBeInTheDocument();
    expect(screen.getByText(/Laboratorio B-204/)).toBeInTheDocument();
  });

  test('dispara las acciones de editar y eliminar', async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onView = jest.fn();

    renderWithProviders(
      <EventCard event={event} onEdit={onEdit} onDelete={onDelete} onView={onView} />,
    );

    await user.click(screen.getByRole('button', { name: /editar/i }));
    expect(onEdit).toHaveBeenCalledWith(event);

    await user.click(screen.getByRole('button', { name: `Eliminar ${event.title}` }));
    expect(onDelete).toHaveBeenCalledWith(event);
  });
});
