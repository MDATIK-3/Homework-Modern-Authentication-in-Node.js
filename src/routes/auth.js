const express = require('express');
const Joi = require('joi');
const { User } = require('../models/User');
const { hashPassword, verifyPassword } = require('../auth/password');
const { issueAccessToken } = require('../auth/token');
const { setSessionUserId, destroySession } = require('../auth/session');
const { requireAuth, requireRole, authenticate } = require('../auth/middlewares');

const router = express.Router();

router.post('/register', async (req, res) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required()
  });

  const { error, value } = schema.validate(req.body || {});
  if (error) return res.status(400).json({ message: 'Invalid input' });

  const email = value.email.toLowerCase();
  const password = value.password;

  const existing = await User.findOne({ email }).select('_id');
  if (existing) return res.status(409).json({ message: 'User already exists' });

  const passwordHash = await hashPassword(password);
  await User.create({ email, passwordHash, roles: ['user'] });

  return res.status(201).json({ message: 'Registered' });
});

router.post('/login/browser', async (req, res) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error, value } = schema.validate(req.body || {});
  if (error) return res.status(400).json({ message: 'Invalid input' });

  const email = value.email.toLowerCase();
  const password = value.password;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  setSessionUserId(req, String(user._id));

  return res.status(200).json({ user: user.toPublic() });
});

router.post('/login/api', async (req, res) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error, value } = schema.validate(req.body || {});
  if (error) return res.status(400).json({ message: 'Invalid input' });

  const email = value.email.toLowerCase();
  const password = value.password;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const accessToken = issueAccessToken({
    sub: String(user._id),
    email: user.email,
    roles: user.roles
  });

  return res.status(200).json({ accessToken });
});

router.get('/me', async (req, res) => {
  const result = await authenticate(req);
  if (!result) return res.status(401).json({ message: 'Unauthenticated' });

  const publicUser = result.user.toPublic();
  const authType = result.authType;
  return res.status(200).json({ user: publicUser, authType });
});

router.post('/logout', async (req, res) => {
  const cookieName = req.session && req.session.cookie && req.session.cookieName;
  await destroySession(req);

  if (cookieName) {
    res.clearCookie(cookieName);
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ message: 'Logged out' });
});

router.get('/admin/users', requireAuth, requireRole(['admin']), async (req, res) => {
  const users = await User.find({}).select('email roles');
  const publicUsers = users.map((u) => u.toPublic());
  return res.status(200).json({ users: publicUsers });
});

module.exports = router;

