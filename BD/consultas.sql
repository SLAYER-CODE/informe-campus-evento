-- ============================================================
-- CampusEventos - Consultas principales usadas por la API
-- Los signos ? son parámetros enviados desde Node.js (mysql2).
-- ============================================================

USE test_campus_eventos;

-- 1) Listar eventos con búsqueda y filtros.
--    El estado (Programado / En curso / Finalizado / Cancelado)
--    se calcula en la API a partir de date, start_time y end_time.
SELECT e.*,
       (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
FROM events e
WHERE (e.title LIKE ? OR e.description LIKE ? OR e.speaker LIKE ? OR e.location LIKE ?)
  AND e.type = ?
  AND e.modality = ?
ORDER BY e.date ASC;

-- 2) Detalle de un evento.
SELECT e.*,
       (SELECT COUNT(*) FROM enrollments en WHERE en.event_id = e.id) AS enrolled_count
FROM events e
WHERE e.id = ?;

-- 3) Participantes inscritos en un evento.
SELECT p.*, en.id AS enrollment_id, en.enrolled_at
FROM enrollments en
INNER JOIN participants p ON p.id = en.participant_id
WHERE en.event_id = ?
ORDER BY p.name ASC;

-- 4) Listar participantes con su número de inscripciones.
SELECT p.*,
       (SELECT COUNT(*) FROM enrollments en WHERE en.participant_id = p.id) AS enrolled_count
FROM participants p
WHERE (p.name LIKE ? OR p.email LIKE ? OR p.document_id LIKE ? OR p.program LIKE ?)
ORDER BY p.name ASC;

-- 5) Eventos en los que está inscrito un participante.
SELECT e.*, en.id AS enrollment_id
FROM enrollments en
INNER JOIN events e ON e.id = en.event_id
WHERE en.participant_id = ?
ORDER BY e.date ASC;

-- 6) Registrar un evento.
INSERT INTO events
  (id, title, type, description, date, start_time, end_time,
   location, modality, capacity, speaker, canceled)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 7) Actualizar un evento.
UPDATE events
SET title = ?, type = ?, description = ?, date = ?, start_time = ?,
    end_time = ?, location = ?, modality = ?, capacity = ?, speaker = ?,
    canceled = ?
WHERE id = ?;

-- 8) Eliminar un evento (sus inscripciones se borran en cascada).
DELETE FROM events WHERE id = ?;

-- 9) Registrar un participante.
INSERT INTO participants
  (id, name, email, document_id, role, program, phone)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- 10) Verificar correo o documento duplicado (alta y edición).
SELECT email, document_id
FROM participants
WHERE (email = ? OR document_id = ?) AND id <> ?;

-- 11) Listar todas las inscripciones con evento y participante.
SELECT en.id AS enrollment_id, en.enrolled_at, en.event_id, en.participant_id,
       e.title, e.type, e.date, e.start_time, e.end_time, e.location,
       e.modality, e.capacity, e.speaker, e.canceled,
       p.name, p.email, p.role, p.program
FROM enrollments en
INNER JOIN events e ON e.id = en.event_id
INNER JOIN participants p ON p.id = en.participant_id
ORDER BY en.enrolled_at DESC;

-- 12) Inscribir un participante controlando el aforo.
--     Se usa una transacción y FOR UPDATE para evitar sobrecupos.
START TRANSACTION;

SELECT *
FROM events
WHERE id = ?
FOR UPDATE;

SELECT COUNT(*) AS total
FROM enrollments
WHERE event_id = ?;

INSERT INTO enrollments (id, event_id, participant_id)
VALUES (?, ?, ?);

COMMIT;

-- 13) Anular una inscripción.
DELETE FROM enrollments WHERE id = ?;

-- 14) Estadísticas del panel.
SELECT COUNT(*) AS total_events FROM events;
SELECT COUNT(*) AS total_participants FROM participants;
SELECT COUNT(*) AS total_enrollments FROM enrollments;
SELECT COALESCE(SUM(capacity), 0) AS total_capacity FROM events;
SELECT type, COUNT(*) AS count FROM events GROUP BY type;
