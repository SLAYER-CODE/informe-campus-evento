# carpeta bd

aqui esta todo lo de la base de datos mariadb del proyecto.

| archivo | contenido |
|---|---|
| `schema.sql` | crea la base `test_campus_eventos` y las tablas events, participants y enrollments. |
| `seed.sql` | datos de ejemplo (8 eventos, 8 participantes y 15 inscripciones). |
| `consultas.sql` | consultas sql que usa la api para el crud, las inscripciones y las estadisticas. |
| `diagrama.mmd` | diagrama entidad-relacion en mermaid. |

## inicializar la base

```bash
npm run db:init
```

el script `server/initDb.js` ejecuta `schema.sql` y, si la tabla de eventos esta
vacia, carga `seed.sql`. tambien se puede hacer a mano:

```bash
mariadb < BD/schema.sql
mariadb < BD/seed.sql
```

## ver el diagrama

el archivo `diagrama.mmd` se puede abrir en https://mermaid.live o generar la
imagen con mermaid cli:

```bash
npx @mermaid-js/mermaid-cli -i BD/diagrama.mmd -o BD/diagrama.png
```
