# CampusEventos

Aplicación web para gestionar eventos académicos (conferencias, talleres,
seminarios y congresos) y sus participantes. Fue desarrollada como proyecto del
Examen Final de Programación Web.

## Tecnologías

- React 18 + Vite
- React Router
- Axios
- Material UI
- Node.js + Express (API REST)
- MariaDB + mysql2 (base de datos relacional)
- Jest + React Testing Library

## Requisitos

- Node.js 18 o superior.
- MariaDB en ejecución. La configuración por defecto usa el socket
  `/run/mysqld/mysqld.sock` y la base `test_campus_eventos`.

Variables de entorno opcionales: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
`DB_NAME` y `DB_SOCKET`.

## Ejecutar el proyecto

```bash
npm install
npm start
```

`npm start` inicializa la base de datos (crea las tablas y carga los datos de
ejemplo si están vacías) y levanta la API y el cliente con `concurrently`.

- Cliente: http://localhost:5173
- API: http://localhost:4000/api

Si solo se quiere levantar una parte:

```bash
npm run db:init  # crea las tablas y carga los datos de ejemplo
npm run server   # API en el puerto 4000 (también inicializa la base)
npm run dev      # cliente en el puerto 5173
```

## Base de datos

La carpeta `BD/` contiene todo lo relacionado con MariaDB:

- `schema.sql`: crea la base y las tablas `events`, `participants` y `enrollments`.
- `seed.sql`: datos de ejemplo.
- `consultas.sql`: consultas SQL usadas por la API.
- `diagrama.mmd`: diagrama entidad-relación en Mermaid.

### Importar la base de datos

Opción automática (crea las tablas y carga los datos si están vacías):

```bash
npm run db:init
```

Opción manual con el cliente de MariaDB:

```bash
mariadb -u root -p < BD/schema.sql
mariadb -u root -p < BD/seed.sql
```

`schema.sql` crea la base `test_campus_eventos` si no existe. Si se usa otro
nombre, se debe indicar en la variable `DB_NAME`. Si el usuario de MariaDB no es
`root`, reemplazar `-u root -p` por las credenciales correspondientes.

## Pruebas

```bash
npm test
npm run test:coverage
```

Actualmente hay 11 archivos de prueba y 25 casos aprobados (unitarios, de
componente y de integración).

## Estructura

```
BD/                scripts SQL y diagrama de la base de datos
server/            API REST con Express y MariaDB
src/api/           cliente Axios y servicios por recurso
src/components/    componentes comunes, de eventos y de participantes
src/context/       notificaciones globales
src/hooks/         hook useApi
src/pages/         pantallas de la aplicación
src/utils/         formato, validaciones y constantes
src/test/          pruebas y utilidades de prueba
```

## Funcionalidades

- Registrar, listar, buscar, editar y eliminar eventos.
- Registrar, listar, editar y eliminar participantes.
- Inscribir participantes en un evento y consultar los inscritos.
- Panel con totales, aforo utilizado y próximos eventos.
- Validaciones en el formulario y en la API (aforo, duplicados, correo, etc.).

La API guarda la información en MariaDB. La inscripción se realiza dentro de una
transacción que bloquea el evento (`SELECT ... FOR UPDATE`) para evitar sobrecupos.

## Informe

El informe del Examen Final está en la raíz del repositorio:

- `informe_examen_final.tex`: código fuente LaTeX.
- `informe_examen_final.pdf`: versión compilada.
- `imagenes/`: capturas de pantalla y diagramas usados en el informe.

Para recompilarlo (dos veces, por el índice):

```bash
pdflatex informe_examen_final.tex
pdflatex informe_examen_final.tex
```
