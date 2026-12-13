import { screen } from '@testing-library/react';
import EventIcon from '@mui/icons-material/Event';
import StatCard from '../components/common/StatCard.jsx';
import { renderWithProviders } from './render.jsx';

test('StatCard muestra la etiqueta y el valor', () => {
  renderWithProviders(<StatCard icon={<EventIcon />} label="Eventos registrados" value={12} />);

  expect(screen.getByText('Eventos registrados')).toBeInTheDocument();
  expect(screen.getByText('12')).toBeInTheDocument();
});
