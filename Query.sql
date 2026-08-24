-- 1. Insertar Localidades (Aprovechamos para meter algunas de tu zona)
INSERT INTO `Localidad` (`id`, `nombre`) VALUES
(1, 'TRENQUE LAUQUEN'),
(2, 'TRES LOMAS'),
(3, 'SALLIQUELÓ'),
(4, 'PELLEGRINI'),
(5, 'LA PLATA');

-- 2. Insertar Administradores (Contraseñas falsas simuladas)
INSERT INTO `Admin` (`email`, `password`, `roles`, `localidadId`) VALUES
('admin.treslomas@eventify.com', '$2y$13$fakehashedpassword123', '["ROLE_ADMIN"]', 2),
('superadmin@eventify.com', '$2y$13$fakehashedpassword456', '["ROLE_SUPER_ADMIN"]', 1);

-- 3. Insertar Eventos (Con fechas actuales y futuras basadas en tu año 2026)
INSERT INTO `Evento` (`id`, `nombre`, `descripcion`, `fechaInicio`, `fechaFin`, `inscripcionAdmin`, `localidadId`) VALUES
(1, 'Encuentro Tecnológico 2026', 'Jornada de robótica y programación', '2026-09-15 08:00:00', '2026-09-15 18:00:00', 1, 2),
(2, 'Torneo Relámpago Fútbol 5', 'Competencia interzonal juvenil', '2026-10-05 10:00:00', '2026-10-06 20:00:00', 1, 1),
(3, 'Campamento de Verano', 'Actividades al aire libre y supervivencia', '2026-12-10 09:00:00', '2026-12-15 12:00:00', 0, 3);

-- 4. Insertar Roles (Los que discutimos que debían separarse)
INSERT INTO `Rol` (`id`, `nombre`) VALUES
(1, 'Participante'),
(2, 'Coordinador'),
(3, 'Acompañante'),
(4, 'Médico');

-- 5. Insertar Participantes Ficticios
INSERT INTO `Participante` (`id`, `nombre`, `apellido`, `dni`, `fechaNacimiento`, `celular`, `obraSocial`, `dieta`, `medicacion`, `observaciones`, `grupoSanguineo`, `vacunacion`, `localidadId`) VALUES
(1, 'LUCAS', 'MARTINEZ', '45123456', '2005-03-14', '2392-111111', 'OSDE', 'ninguna', 'no', 'NINGUNA', 'A+', 'si', 2),
(2, 'SOFIA', 'GOMEZ', '46987654', '2006-07-22', '2392-222222', 'IOMA', 'celiaca', 'no', 'ALERGIA AL MANÍ', 'O+', 'si', 1),
(3, 'MATEO', 'FERNANDEZ', '44555666', '2004-11-05', '2392-333333', 'PAMI', 'vegetariana', 'otro', 'TOMA LEVOTIROXINA', 'B-', 'si', 2),
(4, 'VALENTINA', 'LOPEZ', '47888999', '2008-01-30', '2392-444444', 'Sancor Salud', 'ninguna', 'no', 'NINGUNA', 'A-', 'no', 3),
(5, 'JOAQUIN', 'PEREZ', '45222111', '2005-09-12', '2392-555555', 'Medicus', 'ninguna', 'otro', 'PUFF PARA ASMA', 'AB+', 'si', 4);

-- 6. Insertar Tutores Ficticios
INSERT INTO `Tutor` (`id`, `nombre`, `apellido`, `celular`) VALUES
(1, 'CARLOS', 'MARTINEZ', '2392-666666'),
(2, 'MARIA', 'GOMEZ', '2392-777777'),
(3, 'ROBERTO', 'LOPEZ', '2392-888888');

-- 7. Vincular Participantes con Tutores (Relación N:M)
INSERT INTO `ParticipanteTutor` (`participanteId`, `tutorId`) VALUES
(1, 1), -- Lucas es hijo de Carlos
(2, 2), -- Sofia es hija de Maria
(4, 3); -- Valentina es hija de Roberto

-- 8. Crear Inscripciones Ficticias (Acá le damos vida a la relación Evento-Participante-Rol)
INSERT INTO `Inscripcion` (`fechaRegistro`, `participanteId`, `eventoId`, `rolId`) VALUES
('2026-08-21 10:00:00', 1, 1, 1), -- Lucas como Participante en el Encuentro
('2026-08-21 10:15:00', 2, 1, 1), -- Sofia como Participante en el Encuentro
('2026-08-21 11:30:00', 3, 1, 2), -- Mateo como Coordinador en el Encuentro
('2026-08-22 09:00:00', 4, 2, 1), -- Valentina como Participante en el Torneo
('2026-08-22 09:30:00', 5, 2, 4), -- Joaquin como Médico en el Torneo
('2026-08-22 10:00:00', 1, 3, 2), -- Lucas repite, pero como Coordinador en el Campamento
('2026-08-22 10:10:00', 2, 3, 1); -- Sofia como Participante en el Campamentoevento