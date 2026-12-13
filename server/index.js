import express from 'express';
import cors from 'cors';
import { pool } from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

const EVENT_TYPES = ['Conferencia', 'Taller', 'Seminario', 'Congreso'];
const MODALITIES = ['Presencial', 'Virtual', 'Híbrido'];
const ROLES = ['Estudiante', 'Docente'];

function generateId(prefix) {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function toDateTime(date, time) {
  if (!date) return null;
  const safeTime = time && /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : '00:00';
  const parsed = new Date(`${date}T${safeTime}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function eventStatus(event, now = new Date()) {
  if (event.canceled) return 'Cancelado';
  const start = toDateTime(event.date, event.startTime);
  const end = toDateTime(event.date, event.endTime);
  if (!start || !end) return 'Programado';
  if (now < start) return 'Programado';
  if (now >= start && now <= end) return 'En curso';
  return 'Finalizado';
}

function rowStatus(row) {
  return eventStatus({
    canceled: Boolean(row.canceled),
    date: row.date,
    startTime: String(row.start_time).slice(0, 5),
    endTime: String(row.end_time).slice(0, 5),
  });
}

function mapEvent(row) {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    description: row.description,
    date: row.date,
    startTime: String(row.start_time).slice(0, 5),
    endTime: String(row.end_time).slice(0, 5),
    location: row.location,
    modality: row.modality,
    capacity: Number(row.capacity),
    speaker: row.speaker,
    canceled: Boolean(row.canceled),
    createdAt: row.created_at,
    status: rowStatus(row),
    ...(row.enrolled_count !== undefined
      ? { enrolledCount: Number(row.enrolled_count) }
      : {}),
  };
}

function mapParticipant(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    documentId: row.document_id,
    role: row.role,
    program: row.program,
    phone: row.phone,
    createdAt: row.created_at,
    ...(row.enrolled_count !== undefined
      ? { enrolledCount: Number(row.enrolled_count) }
      : {}),
  };
}

function notFound(res, resource = 'Recurso') {
  return res.status(404).json({ message: `${resource} no encontrado.` });
}

function validateEvent(body, existing = {}) {
  const errors = {};
  const title = normalizeText(body.title ?? existing.title);
  const type = normalizeText(body.type ?? existing.type);
  const date = normalizeText(body.date ?? existing.date);
  const location = normalizeText(body.location ?? existing.location);
  const modality = normalizeText(body.modality ?? existing.modality);
  const capacity = Number(body.capacity ?? existing.capacity);

  if (title.length < 3) errors.title = 'El título debe tener al menos 3 caracteres.';
  if (!EVENT_TYPES.includes(type)) errors.type = 'Seleccione un tipo de evento válido.';
  if (!date) errors.date = 'La fecha es obligatoria.';
  if (!location) errors.location = 'La ubicación es obligatoria.';
  if (!MODALITIES.includes(modality)) errors.modality = 'Seleccione una modalidad válida.';
  if (!Number.isFinite(capacity) || capacity < 1) {
    errors.capacity = 'El aforo debe ser mayor a 0.';
  }

  return { errors, value: { ...body, title, type, date, location, modality, capacity } };
}

function validateParticipant(body, existing = {}) {
  const errors = {};
  const name = normalizeText(body.name ?? existing.name);
  const email = normalizeText(body.email ?? existing.email).toLowerCase();
  const documentId = normalizeText(body.documentId ?? existing.documentId);
  const role = normalizeText(body.role ?? existing.role);
  const program = normalizeText(body.program ?? existing.program);

  if (name.length < 3) errors.name = 'El nombre debe tener al menos 3 caracteres.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Ingrese un correo válido.';
  if (!documentId) errors.documentId = 'El documento es obligatorio.';
  if (!ROLES.includes(role)) errors.role = 'Seleccione un rol válido.';
  if (!program) errors.program = 'El programa académico es obligatorio.';

  return { errors, value: { ...body, name, email, documentId, role, program } };
}

async function participantValidation(body, existing = {}, excludeId = null) {
  const result = validateParticipant(body, existing);
  const { errors, value } = result;

  if (!errors.email && !errors.documentId) {
    const [rows] = await pool.query(
      'SELECT email, document_id FROM participants WHERE (email = ? OR document_id = ?) AND id <> ?',
      [value.email, value.documentId, excludeId ?? ''],
    );

    for (const row of rows) {
      if (String(row.email).toLowerCase() === value.email) {
        errors.email = 'Ya existe un participante con ese correo.';
      }
      if (row.document_id === value.documentId) {
        errors.documentId = 'Ya existe un participante con ese documento.';
      }
    }
  }

  return result;
}

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      service: 'CampusEventos API',
      database: 'MariaDB',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/events', async (req, res, next) => {
  try {
    const { q = '', type = '', modality = '', status = '' } = req.query;
    const search = q.toString().trim();
    const conditions = [];
    const params = [];

    if (search) {
      const like = `%${search}%`;
      conditions.push('(e.title LIKE ? OR e.description LIKE ? OR e.speaker LIKE ? OR e.location LIKE ?)');
      params.push(like, like, like, like);
    }
    if (type) {
      conditions.push('e.type = ?');
      params.push(type);
    }
    if (modality) {
      conditions.push('e.modality = ?');
      params.push(modality);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT e.*, (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
       FROM events e ${where} ORDER BY e.date ASC`,
      params,
    );

    let events = rows.map(mapEvent);
    if (status) events = events.filter((event) => event.status === status);

    res.json(events);
  } catch (error) {
    next(error);
  }
});

app.get('/api/events/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
       FROM events e WHERE e.id = ?`,
      [req.params.id],
    );
    if (!rows.length) return notFound(res, 'Evento');

    const [participantRows] = await pool.query(
      `SELECT p.*, en.id AS enrollment_id, en.enrolled_at
       FROM enrollments en
       INNER JOIN participants p ON p.id = en.participant_id
       WHERE en.event_id = ? ORDER BY p.name ASC`,
      [req.params.id],
    );

    res.json({
      ...mapEvent(rows[0]),
      participants: participantRows.map((row) => ({
        ...mapParticipant(row),
        enrollmentId: row.enrollment_id,
        enrolledAt: row.enrolled_at,
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/events', async (req, res, next) => {
  try {
    const { errors, value } = validateEvent(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    const id = generateId('evt');
    await pool.query(
      `INSERT INTO events
        (id, title, type, description, date, start_time, end_time, location, modality, capacity, speaker, canceled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        value.title,
        value.type,
        normalizeText(value.description),
        value.date,
        normalizeText(value.startTime) || '09:00',
        normalizeText(value.endTime) || '11:00',
        value.location,
        value.modality,
        value.capacity,
        normalizeText(value.speaker),
        value.canceled ? 1 : 0,
      ],
    );

    const [rows] = await pool.query(
      `SELECT e.*, (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
       FROM events e WHERE e.id = ?`,
      [id],
    );
    res.status(201).json(mapEvent(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.put('/api/events/:id', async (req, res, next) => {
  try {
    const [existingRows] = await pool.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!existingRows.length) return notFound(res, 'Evento');

    const current = mapEvent(existingRows[0]);
    const { errors, value } = validateEvent(req.body, current);
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    await pool.query(
      `UPDATE events SET
        title = ?, type = ?, description = ?, date = ?, start_time = ?, end_time = ?,
        location = ?, modality = ?, capacity = ?, speaker = ?, canceled = ?
       WHERE id = ?`,
      [
        value.title,
        value.type,
        normalizeText(value.description ?? current.description),
        value.date,
        normalizeText(value.startTime ?? current.startTime) || current.startTime,
        normalizeText(value.endTime ?? current.endTime) || current.endTime,
        value.location,
        value.modality,
        value.capacity,
        normalizeText(value.speaker ?? current.speaker),
        value.canceled === undefined ? (current.canceled ? 1 : 0) : value.canceled ? 1 : 0,
        req.params.id,
      ],
    );

    const [rows] = await pool.query(
      `SELECT e.*, (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
       FROM events e WHERE e.id = ?`,
      [req.params.id],
    );
    res.json(mapEvent(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/events/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return notFound(res, 'Evento');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/events/:id/participants', async (req, res, next) => {
  try {
    const [eventRows] = await pool.query('SELECT id FROM events WHERE id = ?', [req.params.id]);
    if (!eventRows.length) return notFound(res, 'Evento');

    const [rows] = await pool.query(
      `SELECT p.*, en.id AS enrollment_id, en.enrolled_at
       FROM enrollments en
       INNER JOIN participants p ON p.id = en.participant_id
       WHERE en.event_id = ? ORDER BY p.name ASC`,
      [req.params.id],
    );

    res.json(
      rows.map((row) => ({
        ...mapParticipant(row),
        enrollmentId: row.enrollment_id,
        enrolledAt: row.enrolled_at,
      })),
    );
  } catch (error) {
    next(error);
  }
});

app.get('/api/participants', async (req, res, next) => {
  try {
    const search = (req.query.q ?? '').toString().trim();
    const conditions = [];
    const params = [];

    if (search) {
      const like = `%${search}%`;
      conditions.push('(p.name LIKE ? OR p.email LIKE ? OR p.document_id LIKE ? OR p.program LIKE ?)');
      params.push(like, like, like, like);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT p.*, (SELECT COUNT(*) FROM enrollments en WHERE en.participant_id = p.id) AS enrolled_count
       FROM participants p ${where} ORDER BY p.name ASC`,
      params,
    );

    res.json(rows.map(mapParticipant));
  } catch (error) {
    next(error);
  }
});

app.get('/api/participants/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, (SELECT COUNT(*) FROM enrollments en WHERE en.participant_id = p.id) AS enrolled_count
       FROM participants p WHERE p.id = ?`,
      [req.params.id],
    );
    if (!rows.length) return notFound(res, 'Participante');

    const [eventRows] = await pool.query(
      `SELECT e.*, en.id AS enrollment_id
       FROM enrollments en
       INNER JOIN events e ON e.id = en.event_id
       WHERE en.participant_id = ? ORDER BY e.date ASC`,
      [req.params.id],
    );

    res.json({
      ...mapParticipant(rows[0]),
      events: eventRows.map((row) => ({ ...mapEvent(row), enrollmentId: row.enrollment_id })),
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/participants', async (req, res, next) => {
  try {
    const { errors, value } = await participantValidation(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    const id = generateId('prt');
    await pool.query(
      `INSERT INTO participants (id, name, email, document_id, role, program, phone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        value.name,
        value.email,
        value.documentId,
        value.role,
        value.program,
        normalizeText(value.phone),
      ],
    );

    const [rows] = await pool.query(
      `SELECT p.*, 0 AS enrolled_count FROM participants p WHERE p.id = ?`,
      [id],
    );
    res.status(201).json(mapParticipant(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.put('/api/participants/:id', async (req, res, next) => {
  try {
    const [existingRows] = await pool.query('SELECT * FROM participants WHERE id = ?', [
      req.params.id,
    ]);
    if (!existingRows.length) return notFound(res, 'Participante');

    const current = mapParticipant(existingRows[0]);
    const { errors, value } = await participantValidation(req.body, current, req.params.id);
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    await pool.query(
      `UPDATE participants SET name = ?, email = ?, document_id = ?, role = ?, program = ?, phone = ?
       WHERE id = ?`,
      [
        value.name,
        value.email,
        value.documentId,
        value.role,
        value.program,
        normalizeText(value.phone ?? current.phone),
        req.params.id,
      ],
    );

    const [rows] = await pool.query(
      `SELECT p.*, (SELECT COUNT(*) FROM enrollments en WHERE en.participant_id = p.id) AS enrolled_count
       FROM participants p WHERE p.id = ?`,
      [req.params.id],
    );
    res.json(mapParticipant(rows[0]));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/participants/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM participants WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return notFound(res, 'Participante');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/enrollments', async (req, res, next) => {
  try {
    const eventId = (req.query.eventId ?? '').toString();
    const params = [];
    let filter = '';

    if (eventId) {
      filter = 'WHERE en.event_id = ?';
      params.push(eventId);
    }

    const [rows] = await pool.query(
      `SELECT en.id AS enrollment_id, en.enrolled_at, en.event_id, en.participant_id,
              e.title, e.type, e.date, e.start_time, e.end_time, e.location,
              e.modality, e.capacity, e.speaker, e.canceled,
              p.name, p.email, p.role, p.program
       FROM enrollments en
       INNER JOIN events e ON e.id = en.event_id
       INNER JOIN participants p ON p.id = en.participant_id
       ${filter}
       ORDER BY en.enrolled_at DESC`,
      params,
    );

    res.json(
      rows.map((row) => ({
        id: row.enrollment_id,
        eventId: row.event_id,
        participantId: row.participant_id,
        enrolledAt: row.enrolled_at,
        event: {
          id: row.event_id,
          title: row.title,
          type: row.type,
          date: row.date,
          startTime: String(row.start_time).slice(0, 5),
          endTime: String(row.end_time).slice(0, 5),
          location: row.location,
          modality: row.modality,
          capacity: Number(row.capacity),
          speaker: row.speaker,
          canceled: Boolean(row.canceled),
          status: rowStatus(row),
        },
        participant: {
          id: row.participant_id,
          name: row.name,
          email: row.email,
          role: row.role,
          program: row.program,
        },
      })),
    );
  } catch (error) {
    next(error);
  }
});

app.post('/api/enrollments', async (req, res, next) => {
  const { eventId, participantId } = req.body || {};
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [eventRows] = await connection.query('SELECT * FROM events WHERE id = ? FOR UPDATE', [
      eventId,
    ]);
    if (!eventRows.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Evento no encontrado.' });
    }

    const [participantRows] = await connection.query('SELECT id FROM participants WHERE id = ?', [
      participantId,
    ]);
    if (!participantRows.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Participante no encontrado.' });
    }

    const event = eventRows[0];
    if (rowStatus(event) === 'Cancelado') {
      await connection.rollback();
      return res.status(409).json({ message: 'No se puede inscribir en un evento cancelado.' });
    }

    const [duplicateRows] = await connection.query(
      'SELECT id FROM enrollments WHERE event_id = ? AND participant_id = ?',
      [eventId, participantId],
    );
    if (duplicateRows.length) {
      await connection.rollback();
      return res
        .status(409)
        .json({ message: 'El participante ya está inscrito en este evento.' });
    }

    const [countRows] = await connection.query(
      'SELECT COUNT(*) AS total FROM enrollments WHERE event_id = ?',
      [eventId],
    );
    if (Number(countRows[0].total) >= Number(event.capacity)) {
      await connection.rollback();
      return res.status(409).json({ message: 'El evento alcanzó su aforo máximo.' });
    }

    const id = generateId('enr');
    await connection.query(
      'INSERT INTO enrollments (id, event_id, participant_id) VALUES (?, ?, ?)',
      [id, eventId, participantId],
    );
    await connection.commit();

    res.status(201).json({ id, eventId, participantId, enrolledAt: new Date().toISOString() });
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
});

app.delete('/api/enrollments/:id', async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM enrollments WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return notFound(res, 'Inscripción');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/stats', async (_req, res, next) => {
  try {
    const [[eventCount]] = await pool.query('SELECT COUNT(*) AS total FROM events');
    const [[participantCount]] = await pool.query('SELECT COUNT(*) AS total FROM participants');
    const [[enrollmentCount]] = await pool.query('SELECT COUNT(*) AS total FROM enrollments');
    const [[capacityRow]] = await pool.query(
      'SELECT COALESCE(SUM(capacity), 0) AS total FROM events',
    );
    const [typeRows] = await pool.query('SELECT type, COUNT(*) AS count FROM events GROUP BY type');
    const [statusRows] = await pool.query(
      'SELECT canceled, date, start_time, end_time FROM events',
    );

    const totalEvents = Number(eventCount.total);
    const totalParticipants = Number(participantCount.total);
    const totalEnrollments = Number(enrollmentCount.total);
    const totalCapacity = Number(capacityRow.total);
    const upcomingEvents = statusRows.filter((row) => rowStatus(row) === 'Programado').length;

    res.json({
      totalEvents,
      totalParticipants,
      totalEnrollments,
      upcomingEvents,
      capacityUsage: totalCapacity
        ? Math.round((totalEnrollments / totalCapacity) * 100)
        : 0,
      byType: EVENT_TYPES.map((type) => ({
        type,
        count: Number(typeRows.find((row) => row.type === type)?.count ?? 0),
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Endpoint no encontrado.' });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Error interno del servidor.' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`CampusEventos API escuchando en http://localhost:${PORT}`);
    console.log('Base de datos: MariaDB (test_campus_eventos)');
  });
}

export default app;
