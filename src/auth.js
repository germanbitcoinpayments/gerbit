import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { db } from './data.js';

const sessions = new Map();

export function login(email, password) {
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return null;
  const isValid = bcrypt.compareSync(password, user.passwordHash);
  if (!isValid) return null;

  const token = nanoid(32);
  sessions.set(token, {
    userId: user.id,
    tenantId: user.tenantId,
    role: user.role,
    createdAt: Date.now(),
  });

  return { token, user };
}

export function logout(token) {
  sessions.delete(token);
}

export function getSession(token) {
  if (!token) return null;
  return sessions.get(token) ?? null;
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.portal_session;
  const session = getSession(token);
  if (!session) {
    return res.status(401).json({ error: 'Nicht authentifiziert' });
  }
  req.session = session;
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.session.role)) {
      return res.status(403).json({ error: 'Keine Berechtigung' });
    }
    return next();
  };
}

export function requireTenantAccess(resourceTenantId, session) {
  if (session.role === 'SUPER_ADMIN') return true;
  return session.tenantId === resourceTenantId;
}
