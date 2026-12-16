import mysql from 'mysql2/promise';

const requiredEnvironment = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingEnvironment = requiredEnvironment.filter((key) => !process.env[key]);

// XAMPP commonly uses a passwordless local root account; never permit that in production.
const localPasswordlessRoot =
  process.env.DB_PASSWORD === ''
  && process.env.DB_USER === 'root'
  && ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)
  && process.env.NODE_ENV !== 'production';

if (process.env.DB_PASSWORD === undefined || (process.env.DB_PASSWORD === '' && !localPasswordlessRoot)) {
  missingEnvironment.push('DB_PASSWORD');
}

if (missingEnvironment.length > 0) {
  throw new Error(`Missing database configuration: ${missingEnvironment.join(', ')}`);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  jsonStrings: true,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  charset: 'utf8mb4',
});

export default pool;
