const jwt = require('jsonwebtoken');
const env = require('../config/env');

function issueAccessToken({ sub, email, roles }) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload = {
    sub,
    email,
    roles,
    iat: nowSeconds
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: 'HS256',
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    expiresIn: env.JWT_ACCESS_TOKEN_TTL_SECONDS
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE
  });
}

module.exports = { issueAccessToken, verifyAccessToken };

