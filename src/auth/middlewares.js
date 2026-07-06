const Joi = require('joi');
const { verifyAccessToken } = require('./token');
const { getSessionUserId } = require('./session');
const { User } = require('../models/User');

const authHeaderSchema = Joi.object({
  authorization: Joi.string().allow('').optional()
});

function bearerFromHeader(authorization) {
  if (!authorization) return null;
  const m = String(authorization).match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  return m[1];
}

async function authenticate(req) {
  const sessionUserId = getSessionUserId(req);
  if (sessionUserId) {
    const user = await User.findById(sessionUserId).select('email roles');
    if (user) return { user, authType: 'session-cookie' };
  }

  const { authorization } = authHeaderSchema.validate({ authorization: req.headers.authorization }).value;
  const token = bearerFromHeader(authorization);
  if (!token) return null;

  try {
    const claims = verifyAccessToken(token);
    if (!claims || !claims.sub) return null;
    const user = await User.findById(claims.sub).select('email roles');
    if (!user) return null;
    return { user, authType: 'bearer-token' };
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  authenticate(req)
    .then((result) => {
      if (!result) return res.status(401).json({ message: 'Unauthenticated' });
      req.auth = result;
      return next();
    })
    .catch(() => res.status(401).json({ message: 'Unauthenticated' }));
}

function requireRole(roles) {
  return (req, res, next) => {
    const user = req.auth && req.auth.user;
    if (!user) return res.status(401).json({ message: 'Unauthenticated' });
    const userRoles = Array.isArray(user.roles) ? user.roles : [];
    const ok = roles.some((r) => userRoles.includes(r));
    if (!ok) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

module.exports = { authenticate, requireAuth, requireRole };

