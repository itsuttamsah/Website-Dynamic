import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

export function getAdminToken(req) {
  const authorization = req.header('Authorization') || '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
}

async function resolveAdminSession(token) {
  const secret = process.env.ADMIN_JWT_SECRET;

  if (!token || !secret) return null;

  let admin;
  try {
    admin = jwt.verify(token, secret);
  } catch {
    return null;
  }

  if (!admin.userId || admin.role !== 'admin' || typeof admin.jti !== 'string') return null;

  const [rows] = await pool.execute(
    `SELECT
       revoked_at,
       last_activity_at <= DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 15 MINUTE) AS idle_expired,
       last_seen_at <= DATE_SUB(CURRENT_TIMESTAMP(3), INTERVAL 3 MINUTE) AS tabs_expired
     FROM admin_sessions
     WHERE session_id = ? AND admin_id = ?
     LIMIT 1`,
    [admin.jti, admin.userId],
  );
  const session = rows[0];
  if (!session) return null;

  if (session.revoked_at || session.idle_expired || session.tabs_expired) {
    await pool.execute(
      'UPDATE admin_sessions SET revoked_at = COALESCE(revoked_at, CURRENT_TIMESTAMP(3)) WHERE session_id = ?',
      [admin.jti],
    );
    return null;
  }

  await pool.execute(
    'UPDATE admin_sessions SET last_seen_at = CURRENT_TIMESTAMP(3) WHERE session_id = ? AND revoked_at IS NULL',
    [admin.jti],
  );
  return admin;
}

const auth = (req, res, next) => {
  const token = getAdminToken(req);
  if (!token || !process.env.ADMIN_JWT_SECRET) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }

  resolveAdminSession(token)
    .then((admin) => {
      if (!admin) return res.status(401).json({ error: 'Invalid or expired authentication token.' });
      req.admin = admin;
      return next();
    })
    .catch(next);
};

export const optionalAuth = (req, res, next) => {
  const token = getAdminToken(req);
  if (!token) return next();

  resolveAdminSession(token)
    .then((admin) => {
      if (admin) req.admin = admin;
      return next();
    })
    .catch(next);
};

export default auth;
