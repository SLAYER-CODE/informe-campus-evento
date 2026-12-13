export const EVENT_TYPES = ['Conferencia', 'Taller', 'Seminario', 'Congreso'];

export const MODALITIES = ['Presencial', 'Virtual', 'Híbrido'];

export const EVENT_STATUS = ['Programado', 'En curso', 'Finalizado', 'Cancelado'];

export const PARTICIPANT_ROLES = ['Estudiante', 'Docente'];

export const STATUS_COLOR = {
  Programado: 'info',
  'En curso': 'success',
  Finalizado: 'default',
  Cancelado: 'error',
};

export const TYPE_COLOR = {
  Conferencia: 'primary',
  Taller: 'secondary',
  Seminario: 'warning',
  Congreso: 'success',
};

export const EMPTY_EVENT = {
  title: '',
  type: 'Conferencia',
  description: '',
  date: '',
  startTime: '09:00',
  endTime: '11:00',
  location: '',
  modality: 'Presencial',
  capacity: 50,
  speaker: '',
};

export const EMPTY_PARTICIPANT = {
  name: '',
  email: '',
  documentId: '',
  role: 'Estudiante',
  program: '',
  phone: '',
};
