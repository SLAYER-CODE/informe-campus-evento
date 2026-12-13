import { validateEvent, validateParticipant, hasErrors } from '../utils/validators.js';

describe('validateEvent', () => {
  const validEvent = {
    title: 'Taller de React',
    type: 'Taller',
    date: '2026-08-20',
    startTime: '09:00',
    endTime: '11:00',
    location: 'Laboratorio 3',
    modality: 'Presencial',
    capacity: 30,
  };

  test('acepta un evento completo', () => {
    expect(validateEvent(validEvent)).toEqual({});
  });

  test('detecta título demasiado corto', () => {
    const errors = validateEvent({ ...validEvent, title: 'AB' });
    expect(errors.title).toMatch(/al menos 3 caracteres/);
    expect(hasErrors(errors)).toBe(true);
  });

  test('detecta aforo inválido', () => {
    const errors = validateEvent({ ...validEvent, capacity: 0 });
    expect(errors.capacity).toMatch(/mayor a 0/);
  });

  test('detecta hora de fin anterior al inicio', () => {
    const errors = validateEvent({ ...validEvent, startTime: '12:00', endTime: '10:00' });
    expect(errors.endTime).toMatch(/posterior/);
  });
});

describe('validateParticipant', () => {
  const validParticipant = {
    name: 'Ana Torres',
    email: 'ana.torres@uc.edu.pe',
    documentId: '70123456',
    role: 'Estudiante',
    program: 'Ingeniería de Sistemas',
  };

  test('acepta un participante válido', () => {
    expect(validateParticipant(validParticipant)).toEqual({});
  });

  test('rechaza un correo inválido', () => {
    const errors = validateParticipant({ ...validParticipant, email: 'correo-malo' });
    expect(errors.email).toBeDefined();
  });

  test('exige el programa académico', () => {
    const errors = validateParticipant({ ...validParticipant, program: '' });
    expect(errors.program).toBeDefined();
  });
});
