import { existsSync } from 'node:fs';
import mysql from 'mysql2/promise';

const DEFAULT_SOCKET = '/run/mysqld/mysqld.sock';
const socketPath = process.env.DB_SOCKET || DEFAULT_SOCKET;
const useSocket = !process.env.DB_HOST && existsSync(socketPath);

export const dbConfig = {
  user: process.env.DB_USER ?? '',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME || 'test_campus_eventos',
  charset: 'utf8mb4',
  dateStrings: true,
  ...(useSocket
    ? { socketPath }
    : {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT) || 3306,
      }),
};

export const initConfig = {
  ...dbConfig,
  database: undefined,
  multipleStatements: true,
};

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
});
