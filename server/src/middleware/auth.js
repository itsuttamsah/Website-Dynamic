import jwt from 'jsonwebtoken';

export function getAdminToken(req) {
  const authorization = req.header('Authorization') || '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
}

const auth = (req, res, next) => {
  const token = getAdminToken(req);
  const secret = process.env.ADMIN_JWT_SECRET;

  if (!token || !secret) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }

  try {
    req.admin = jwt.verify(token, secret);
    if (!req.admin.userId || req.admin.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};

export default auth;
