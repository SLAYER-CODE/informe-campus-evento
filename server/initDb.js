import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { initConfig, dbConfig } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BD_DIR = path.join(__dirname, '..', 'BD');

async function runSqlFile(connection, fileName) {
  const sql = await readFile(path.join(BD_DIR, fileName), 'utf8');
  await connection.query(sql);
  console.log(`  Ejecutado BD/${fileName}`);
}

async function main() {
  const connection = await mysql.createConnection(initConfig);

  try {
    console.log('Inicializando base de datos MariaDB...');
    await runSqlFile(connection, 'schema.sql');

    const [rows] = await connection.query(
      `SELECT COUNT(*) AS total FROM \`${dbConfig.database}\`.events`,
    );

    if (Number(rows[0].total) === 0) {
      await runSqlFile(connection, 'seed.sql');
      console.log('Datos de ejemplo cargados.');
    } else {
      console.log('La base ya tiene datos; no se recargan los ejemplos.');
    }

    console.log(`Base de datos lista: ${dbConfig.database}`);
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('No se pudo inicializar la base de datos:', error.message);
  process.exit(1);
});
