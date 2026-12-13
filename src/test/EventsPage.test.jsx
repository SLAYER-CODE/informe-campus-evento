import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventsPage from '../pages/EventsPage.jsx';
import { deleteEvent, listEvents } from '../api/events.js';
import { renderWithProviders } from './render.jsx';

jest.mock('../api/events.js');

const events = [
  {
    id: 'evt_1',
    title: 'Congreso de Ingeniería de Software',
    description: 'Ponencias y talleres.',
    type: 'Congreso',
    status: 'Programado',
    date: '2026-09-12',
    startTime: '09:00',
    endTime: '17:00',
    location: 'Auditorio Principal',
    modality: 'Presencial',
    capacity: 200,
    enrolledCount: 40,
    speaker: 'Dra. Lucía Fernández',
  },
  {
    id: 'evt_2',
    title: 'Taller de React',
    description: 'Componentes y hooks.',
    type: 'Taller',
    status: 'Programado',
    date: '2026-10-03',
    startTime: '15:00',
    endTime: '18:00',
    location: 'Laboratorio B-204',
    modality: 'Presencial',
    capacity: 30,
    enrolledCount: 5,
    speaker: 'Ing. Marco Salazar',
  },
];

describe('EventsPage (integración)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listEvents.mockResolvedValue(events);
    deleteEvent.mockResolvedValue();
  });

  test('lista los eventos que devuelve la API', async () => {
    renderWithProviders(<EventsPage />, { route: '/eventos' });

    expect(await screen.findByText(events[0].title)).toBeInTheDocument();
    expect(screen.getByText(events[1].title)).toBeInTheDocument();
    expect(listEvents).toHaveBeenCalled();
  });

  test('permite eliminar un evento con confirmación', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EventsPage />, { route: '/eventos' });

    await screen.findByText(events[0].title);
    await user.click(
      screen.getByRole('button', { name: `Eliminar ${events[0].title}` }),
    );

    expect(screen.getByText(/¿Seguro que desea eliminar/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^eliminar$/i }));

    await waitFor(() => {
      expect(deleteEvent).toHaveBeenCalledWith(events[0].id);
    });
  });
});
