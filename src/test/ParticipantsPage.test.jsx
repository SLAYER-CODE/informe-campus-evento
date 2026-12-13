import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ParticipantsPage from '../pages/ParticipantsPage.jsx';
import { deleteParticipant, listParticipants } from '../api/participants.js';
import { renderWithProviders } from './render.jsx';

jest.mock('../api/participants.js');

const participants = [
  {
    id: 'prt_1',
    name: 'Ana Lucía Torres',
    email: 'ana.torres@uc.edu.pe',
    documentId: '70123456',
    role: 'Estudiante',
    program: 'Ingeniería de Sistemas',
    enrolledCount: 2,
  },
  {
    id: 'prt_2',
    name: 'Jorge Salinas',
    email: 'jorge.salinas@uc.edu.pe',
    documentId: '73456789',
    role: 'Docente',
    program: 'Ingeniería de Software',
    enrolledCount: 1,
  },
];

describe('ParticipantsPage (integración)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listParticipants.mockResolvedValue(participants);
    deleteParticipant.mockResolvedValue();
  });

  test('muestra la tabla de participantes', async () => {
    renderWithProviders(<ParticipantsPage />, { route: '/participantes' });

    expect(await screen.findByText('Ana Lucía Torres')).toBeInTheDocument();
    expect(screen.getByText('Jorge Salinas')).toBeInTheDocument();
    expect(screen.getAllByText('Estudiante').length).toBeGreaterThan(0);
  });

  test('elimina un participante tras confirmar', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ParticipantsPage />, { route: '/participantes' });

    await screen.findByText('Ana Lucía Torres');
    await user.click(screen.getByRole('button', { name: 'Eliminar Ana Lucía Torres' }));
    await user.click(screen.getByRole('button', { name: /^eliminar$/i }));

    await waitFor(() => {
      expect(deleteParticipant).toHaveBeenCalledWith('prt_1');
    });
  });
});
