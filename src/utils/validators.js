import { EVENT_TYPES, MODALITIES, PARTICIPANT_ROLES } from './constants.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateEvent(values) {
  const errors = {};
  const title = (values.title ?? '').trim();
  const capacity = Number(values.capacity);

  if (title.length < 3) {
    errors.title = 'El título debe tener al menos 3 caracteres.';
  }
  if (!EVENT_TYPES.includes(values.type)) {
    errors.type = 'Seleccione un tipo de evento válido.';
  }
  if (!values.date) {
    errors.date = 'La fecha es obligatoria.';
  }
  if (!MODALITIES.includes(values.modality)) {
    errors.modality = 'Seleccione una modalidad válida.';
  }
  if (!(values.location ?? '').trim()) {
    errors.location = 'La ubicación es obligatoria.';
  }
  if (values.startTime && !TIME_PATTERN.test(values.startTime)) {
    errors.startTime = 'Use el formato HH:MM.';
  }
  if (values.endTime && !TIME_PATTERN.test(values.endTime)) {
    errors.endTime = 'Use el formato HH:MM.';
  }
  if (values.startTime && values.endTime && values.startTime >= values.endTime) {
    errors.endTime = 'La hora de fin debe ser posterior a la de inicio.';
  }
  if (!Number.isFinite(capacity) || capacity < 1) {
    errors.capacity = 'El aforo debe ser mayor a 0.';
  }

  return errors;
}

export function validateParticipant(values) {
  const errors = {};
  const name = (values.name ?? '').trim();
  const email = (values.email ?? '').trim().toLowerCase();

  if (name.length < 3) {
    errors.name = 'El nombre debe tener al menos 3 caracteres.';
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Ingrese un correo válido.';
  }
  if (!(values.documentId ?? '').trim()) {
    errors.documentId = 'El documento es obligatorio.';
  }
  if (!PARTICIPANT_ROLES.includes(values.role)) {
    errors.role = 'Seleccione un rol válido.';
  }
  if (!(values.program ?? '').trim()) {
    errors.program = 'El programa académico es obligatorio.';
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
