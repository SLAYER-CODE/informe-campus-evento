import { Route, Routes } from 'react-router-dom';
import { screen } from '@testing-library/react';
import EventDetailPage from '../pages/EventDetailPage.jsx';
import { getEvent } from '../api/events.js';
import { listParticipants } from '../api/participants.js';
import { renderWithProviders } from './render.jsx';

jest.mock('../api/events.js');
jest.mock('../api/participants.js');

const event = {
  id: 'evt_1',
  title: 'Seminario de Inteligencia Artificial',
  type: 'Seminario',
  description: 'Casos de aplicación de IA en la industria.',
  date: '2026-06-10',
  startTime: '10:00',
  endTime: '12:30',
  location: 'Plataforma Virtual UC',
  modality: 'Virtual',
  capacity: 100,
  enrolledCount: 1,
  speaker: 'Dr. Andrés Kobayashi',
  status: 'Programado',
  participants: [
    {
      id: 'prt_1',
      name: 'Valeria Mendoza',
      email: 'valeria.mendoza@uc.edu.pe',
      role: 'Estudiante',
      program: 'Administración',
      enrollmentId: 'enr_1',
    },
  ],
};

function renderDetail() {
  return renderWithProviders(
    <Routes>
      <Route path="/eventos/:id" element={<EventDetailPage />} />
    </Routes>,
    { route: '/eventos/evt_1' },
  );
}

describe('EventDetailPage (integración)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getEvent.mockResolvedValue(event);
    listParticipants.mockResolvedValue([
      {
        id: 'prt_2',
        name: 'Diego Ramírez',
        email: 'diego.ramirez@uc.edu.pe',
        role: 'Estudiante',
        program: 'Ingeniería de Software',
      },
    ]);
  });

  test('muestra la información del evento y sus inscritos', async () => {
    renderDetail();

    expect(await screen.findByText(event.title)).toBeInTheDocument();
    expect(screen.getByText('Valeria Mendoza')).toBeInTheDocument();
    expect(screen.getByText(/personas inscritas de 100/i)).toBeInTheDocument();
    expect(getEvent).toHaveBeenCalledWith('evt_1');
  });
});
