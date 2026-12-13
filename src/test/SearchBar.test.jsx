import { fireEvent, screen } from '@testing-library/react';
import SearchBar from '../components/common/SearchBar.jsx';
import { renderWithProviders } from './render.jsx';

test('SearchBar propaga el texto ingresado', () => {
  const onChange = jest.fn();
  renderWithProviders(<SearchBar value="" onChange={onChange} placeholder="Buscar evento" />);

  const input = screen.getByPlaceholderText('Buscar evento');
  fireEvent.change(input, { target: { value: 'react' } });

  expect(onChange).toHaveBeenCalledWith('react');
});
