const dotenv = require('dotenv');

dotenv.config();

function requireEnv(name) {
  const v = process.env[name];
  if (v === undefined || v === null || String(v).trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

function parseIntEnv(name, fallback) {
  const v = process.env[name];
  if (v === undefined || v === null || String(v).trim() === '') {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing required environment variable: ${name}`);
  }
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Invalid number for environment variable: ${name}`);
  return n;
}

const env = {
  PORT: parseIntEnv('PORT', 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: requireEnv('MONGODB_URI'),

  JWT_ISSUER: requireEnv('JWT_ISSUER'),
  JWT_AUDIENCE: requireEnv('JWT_AUDIENCE'),
  JWT_ACCESS_TOKEN_TTL_SECONDS: parseIntEnv('JWT_ACCESS_TOKEN_TTL_SECONDS'),
  JWT_SECRET: requireEnv('JWT_SECRET'),

  SESSION_SECRET: requireEnv('SESSION_SECRET'),
  COOKIE_NAME: process.env.COOKIE_NAME || 'auth_sid',

  ADMIN_EMAIL: requireEnv('ADMIN_EMAIL'),
  ADMIN_PASSWORD: requireEnv('ADMIN_PASSWORD')
};

if (env.JWT_ACCESS_TOKEN_TTL_SECONDS < 60) {
  throw new Error('JWT_ACCESS_TOKEN_TTL_SECONDS must be at least 60 seconds');
}

module.exports = env;

