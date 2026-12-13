import { formatDate, formatTime, getInitials, truncate } from '../utils/format.js';

describe('utilidades de formato', () => {
  test('formatDate devuelve una fecha legible', () => {
    expect(formatDate('2026-03-18')).toContain('2026');
    expect(formatDate('')).toBe('Sin fecha');
  });

  test('formatTime convierte a formato de 12 horas', () => {
    expect(formatTime('09:00')).toBe('9:00 a. m.');
    expect(formatTime('15:30')).toBe('3:30 p. m.');
    expect(formatTime('')).toBe('');
  });

  test('getInitials toma las dos primeras iniciales', () => {
    expect(getInitials('Edwin Paz Haurahaura')).toBe('EP');
    expect(getInitials('')).toBe('');
  });

  test('truncate recorta textos largos', () => {
    const text = 'a'.repeat(20);
    expect(truncate(text, 10)).toHaveLength(11);
    expect(truncate('corto', 10)).toBe('corto');
  });
});
