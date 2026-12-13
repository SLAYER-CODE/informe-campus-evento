-- ============================================================
-- CampusEventos - Datos de ejemplo
-- Solo se cargan cuando la tabla events está vacía.
-- ============================================================

USE test_campus_eventos;

INSERT INTO events
  (id, title, type, description, date, start_time, end_time, location, modality, capacity, speaker, canceled, created_at)
VALUES
  ('evt_congreso_software', 'Congreso Internacional de Ingeniería de Software', 'Congreso',
   'Encuentro académico con ponentes nacionales e internacionales sobre arquitectura de software, calidad y tendencias de la industria.',
   '2026-03-18', '09:00:00', '17:00:00', 'Auditorio Principal', 'Presencial', 250,
   'Dra. Lucía Fernández', 0, '2026-01-15 10:00:00'),
  ('evt_taller_react', 'Taller de Desarrollo Web con React', 'Taller',
   'Taller práctico de componentes reutilizables, hooks y consumo de APIs REST con React y React Router.',
   '2026-04-22', '15:00:00', '18:00:00', 'Laboratorio B-204', 'Presencial', 30,
   'Ing. Marco Salazar', 0, '2026-02-02 14:30:00'),
  ('evt_seminario_ia', 'Seminario de Inteligencia Artificial Aplicada', 'Seminario',
   'Casos de aplicación de machine learning en salud, educación y procesos industriales.',
   '2026-06-10', '10:00:00', '12:30:00', 'Plataforma Virtual UC', 'Virtual', 500,
   'Dr. Andrés Kobayashi', 0, '2026-03-01 09:15:00'),
  ('evt_conf_ciberseguridad', 'Conferencia: Ciberseguridad en la Nube', 'Conferencia',
   'Buenas prácticas de seguridad, identidad y protección de datos en entornos cloud.',
   '2026-09-05', '11:00:00', '13:00:00', 'Auditorio A', 'Híbrido', 150,
   'Mg. Valeria Torres', 0, '2026-05-12 16:40:00'),
  ('evt_hackaton', 'Hackatón de Innovación Social', 'Taller',
   'Maratón de prototipado para resolver retos de inclusión y sostenibilidad en la comunidad.',
   '2027-03-14', '08:00:00', '20:00:00', 'Campus Deportivo', 'Presencial', 80,
   'Equipo de Innovación UC', 0, '2026-11-20 12:00:00'),
  ('evt_seminario_agile', 'Seminario de Gestión de Proyectos Ágiles', 'Seminario',
   'Marcos de trabajo ágiles, métricas de equipo y gestión de portafolio de proyectos.',
   '2027-04-08', '16:00:00', '18:00:00', 'Aula Magna', 'Híbrido', 120,
   'PMO Universidad Continental', 0, '2026-11-25 11:10:00'),
  ('evt_congreso_salud', 'Congreso de Salud Digital', 'Congreso',
   'Innovación tecnológica aplicada a la atención clínica, telemedicina e historias clínicas electrónicas.',
   '2027-05-20', '09:00:00', '18:00:00', 'Centro de Convenciones', 'Presencial', 300,
   'Dra. Camila Rojas', 0, '2026-12-01 08:30:00'),
  ('evt_conf_liderazgo', 'Conferencia Magistral: Liderazgo y Ética Profesional', 'Conferencia',
   'Reflexión sobre el liderazgo responsable y la ética en el ejercicio profesional.',
   '2027-06-02', '18:00:00', '20:00:00', 'Auditorio Principal', 'Presencial', 400,
   'Dr. Ricardo Paredes', 0, '2026-12-05 10:45:00');

INSERT INTO participants
  (id, name, email, document_id, role, program, phone, created_at)
VALUES
  ('prt_ana_torres', 'Ana Lucía Torres', 'ana.torres@uc.edu.pe', '70123456',
   'Estudiante', 'Ingeniería de Sistemas', '987654321', '2026-02-10 09:00:00'),
  ('prt_diego_ramirez', 'Diego Ramírez', 'diego.ramirez@uc.edu.pe', '71234567',
   'Estudiante', 'Ingeniería de Software', '912345678', '2026-02-11 10:20:00'),
  ('prt_valeria_mendoza', 'Valeria Mendoza', 'valeria.mendoza@uc.edu.pe', '72345678',
   'Estudiante', 'Administración de Empresas', '923456789', '2026-02-12 11:40:00'),
  ('prt_jorge_salinas', 'Jorge Salinas', 'jorge.salinas@uc.edu.pe', '73456789',
   'Docente', 'Ingeniería de Software', '934567890', '2026-02-13 13:00:00'),
  ('prt_camila_rojas', 'Camila Rojas', 'camila.rojas@uc.edu.pe', '74567890',
   'Docente', 'Ciencias de la Salud', '945678901', '2026-02-14 14:15:00'),
  ('prt_mateo_cardenas', 'Mateo Cárdenas', 'mateo.cardenas@uc.edu.pe', '75678901',
   'Estudiante', 'Ingeniería Industrial', '956789012', '2026-02-15 15:30:00'),
  ('prt_rocio_paredes', 'Rocío Paredes', 'rocio.paredes@uc.edu.pe', '76789012',
   'Estudiante', 'Derecho', '967890123', '2026-02-16 16:45:00'),
  ('prt_sebastian_flores', 'Sebastián Flores', 'sebastian.flores@uc.edu.pe', '77890123',
   'Estudiante', 'Arquitectura', '978901234', '2026-02-17 17:55:00');

INSERT INTO enrollments (id, event_id, participant_id, enrolled_at)
VALUES
  ('enr_001', 'evt_congreso_software', 'prt_ana_torres', '2026-02-18 09:00:00'),
  ('enr_002', 'evt_congreso_software', 'prt_diego_ramirez', '2026-02-19 09:00:00'),
  ('enr_003', 'evt_congreso_software', 'prt_jorge_salinas', '2026-02-20 09:00:00'),
  ('enr_004', 'evt_taller_react', 'prt_ana_torres', '2026-02-21 09:00:00'),
  ('enr_005', 'evt_taller_react', 'prt_diego_ramirez', '2026-02-22 09:00:00'),
  ('enr_006', 'evt_taller_react', 'prt_mateo_cardenas', '2026-02-23 09:00:00'),
  ('enr_007', 'evt_seminario_ia', 'prt_valeria_mendoza', '2026-02-24 09:00:00'),
  ('enr_008', 'evt_seminario_ia', 'prt_sebastian_flores', '2026-02-25 09:00:00'),
  ('enr_009', 'evt_conf_ciberseguridad', 'prt_jorge_salinas', '2026-02-26 09:00:00'),
  ('enr_010', 'evt_conf_ciberseguridad', 'prt_rocio_paredes', '2026-02-27 09:00:00'),
  ('enr_011', 'evt_hackaton', 'prt_mateo_cardenas', '2026-02-28 09:00:00'),
  ('enr_012', 'evt_hackaton', 'prt_sebastian_flores', '2026-03-01 09:00:00'),
  ('enr_013', 'evt_seminario_agile', 'prt_valeria_mendoza', '2026-03-02 09:00:00'),
  ('enr_014', 'evt_congreso_salud', 'prt_camila_rojas', '2026-03-03 09:00:00'),
  ('enr_015', 'evt_congreso_salud', 'prt_rocio_paredes', '2026-03-04 09:00:00');
