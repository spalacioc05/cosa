const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const {
  DB_HOST,
  DB_PORT = 5432,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  DB_SSL = 'false',
} = process.env;

const useSSL = String(DB_SSL).toLowerCase() === 'true';

const pool = new Pool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

// Verificar la conexión al importar este módulo
(async function verifyConnection() {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Conexión establecida con Neon');
  } catch (err) {
    console.error('❌ No se pudo conectar a Neon:', err.message || err);
  }
})();

module.exports = pool;
// Provide a default export for ESM-style imports (interop)
module.exports.default = pool;
