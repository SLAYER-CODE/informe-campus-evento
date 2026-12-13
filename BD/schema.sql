-- ============================================================
-- CampusEventos - Esquema de la base de datos (MariaDB)
-- Ejecutar con: npm run db:init
-- ============================================================

CREATE DATABASE IF NOT EXISTS test_campus_eventos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE test_campus_eventos;

CREATE TABLE IF NOT EXISTS events (
  id           VARCHAR(40)  NOT NULL,
  title        VARCHAR(150) NOT NULL,
  type         ENUM('Conferencia', 'Taller', 'Seminario', 'Congreso') NOT NULL,
  description  TEXT         NOT NULL,
  date         DATE         NOT NULL,
  start_time   TIME         NOT NULL,
  end_time     TIME         NOT NULL,
  location     VARCHAR(150) NOT NULL,
  modality     ENUM('Presencial', 'Virtual', 'Híbrido') NOT NULL,
  capacity     INT UNSIGNED NOT NULL,
  speaker      VARCHAR(120) NOT NULL DEFAULT '',
  canceled     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_events_date (date),
  INDEX idx_events_type (type),
  INDEX idx_events_modality (modality),
  CONSTRAINT chk_events_capacity CHECK (capacity > 0),
  CONSTRAINT chk_events_time CHECK (end_time > start_time)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS participants (
  id           VARCHAR(40)  NOT NULL,
  name         VARCHAR(120) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  document_id  VARCHAR(20)  NOT NULL,
  role         ENUM('Estudiante', 'Docente') NOT NULL,
  program      VARCHAR(120) NOT NULL,
  phone        VARCHAR(20)  NOT NULL DEFAULT '',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_participants_email (email),
  UNIQUE KEY uq_participants_document (document_id)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS enrollments (
  id              VARCHAR(40) NOT NULL,
  event_id        VARCHAR(40) NOT NULL,
  participant_id  VARCHAR(40) NOT NULL,
  enrolled_at     DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_enrollment (event_id, participant_id),
  INDEX idx_enrollments_event (event_id),
  INDEX idx_enrollments_participant (participant_id),
  CONSTRAINT fk_enrollments_event
    FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_participant
    FOREIGN KEY (participant_id) REFERENCES participants (id) ON DELETE CASCADE
) ENGINE = InnoDB;
