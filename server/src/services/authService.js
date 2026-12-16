import { randomBytes, randomUUID, scrypt as callbackScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import pool from '../config/database.js';

const scrypt = promisify(callbackScrypt);
const KEY_LENGTH = 64;

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = await scrypt(password, salt, KEY_LENGTH);
  return { salt, hash: hash.toString('hex') };
}

async function passwordMatches(password, salt, storedHash) {
  const candidate = await scrypt(password, salt, KEY_LENGTH);
  const expected = Buffer.from(storedHash, 'hex');
  return expected.length === candidate.length && timingSafeEqual(expected, candidate);
}

export async function ensureBootstrapAdmin() {
  const [rows] = await pool.query('SELECT id FROM admin_users LIMIT 1');
  if (rows.length > 0) return;

  const username = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASS;
  if (!username || !password) {
    throw new Error('ADMIN_USER and ADMIN_PASS are required to bootstrap the first admin account.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASS must be at least 12 characters long.');
  }

  const { salt, hash } = await hashPassword(password);
  await pool.execute(
    'INSERT INTO admin_users (username, password_salt, password_hash) VALUES (?, ?, ?)',
    [username, salt, hash],
  );
  console.log('Created the initial administrator account from environment configuration.');
}

export async function authenticateAdmin(username, password) {
  const [rows] = await pool.execute(
    'SELECT id, username, password_salt, password_hash FROM admin_users WHERE username = ?',
    [username],
  );
  const admin = rows[0];
  if (!admin || !(await passwordMatches(password, admin.password_salt, admin.password_hash))) {
    return null;
  }

  return { id: admin.id, username: admin.username };
}

export async function createAdminSession(adminId) {
  const sessionId = randomUUID();
  await pool.execute(
    `DELETE FROM admin_sessions
     WHERE revoked_at IS NOT NULL
        OR (
          last_activity_at <= DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 15 MINUTE)
          AND last_seen_at <= DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 3 MINUTE)
        )`,
  );
  await pool.execute(
    'INSERT INTO admin_sessions (session_id, admin_id) VALUES (?, ?)',
    [sessionId, adminId],
  );
  return sessionId;
}

export async function revokeAdminSession(sessionId, adminId) {
  await pool.execute(
    'UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP(3) WHERE session_id = ? AND admin_id = ? AND revoked_at IS NULL',
    [sessionId, adminId],
  );
}

export async function changeAdminPassword(adminId, currentPassword, newPassword) {
  const [rows] = await pool.execute(
    'SELECT password_salt, password_hash FROM admin_users WHERE id = ?',
    [adminId],
  );
  const admin = rows[0];
  if (!admin || !(await passwordMatches(currentPassword, admin.password_salt, admin.password_hash))) {
    return false;
  }

  const { salt, hash } = await hashPassword(newPassword);
  await pool.execute(
    'UPDATE admin_users SET password_salt = ?, password_hash = ? WHERE id = ?',
    [salt, hash, adminId],
  );
  return true;
}
