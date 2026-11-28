// Conexão com o MySQL. Todo o backend usa este pool.
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'app_Lembretes',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  // Faz o banco devolver datas como texto ("2026-12-03 20:00:00") em vez de objetos Date.
  // Assim evitamos problemas de fuso horário.
  dateStrings: true,
});

module.exports = pool;