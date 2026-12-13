# Carpeta BD

Contiene todo lo relacionado con la base de datos MariaDB del proyecto.

| Archivo | Contenido |
|---|---|
| `schema.sql` | Crea la base `test_campus_eventos` y las tablas `events`, `participants` y `enrollments`. |
| `seed.sql` | Datos de ejemplo (8 eventos, 8 participantes y 15 inscripciones). |
| `consultas.sql` | Consultas SQL que usa la API para el CRUD, las inscripciones y las estadísticas. |
| `diagrama.mmd` | Diagrama entidad-relación en formato Mermaid. |

## Inicializar la base

```bash
npm run db:init
```

El script `server/initDb.js` ejecuta `schema.sql` y, si la tabla de eventos está
vacía, carga `seed.sql`. También se puede ejecutar manualmente:

```bash
mariadb < BD/schema.sql
mariadb < BD/seed.sql
```

## Ver el diagrama

El archivo `diagrama.mmd` se puede abrir en https://mermaid.live o renderizar con
Mermaid CLI:

```bash
npx @mermaid-js/mermaid-cli -i BD/diagrama.mmd -o BD/diagrama.png
```
