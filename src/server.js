const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const morgan = require('morgan');
const mongoose = require('mongoose');
const env = require('./config/env');
const { connectMongo } = require('./config/mongo');
const { User } = require('./models/User');
const routes = require('./routes/auth');

async function ensureAdmin() {
  const email = env.ADMIN_EMAIL.toLowerCase();
  const password = env.ADMIN_PASSWORD;

  const existing = await User.findOne({ email }).select('_id');
  if (existing) return;

  const { hashPassword } = require('./auth/password');
  const passwordHash = await hashPassword(password);

  await User.create({ email, passwordHash, roles: ['admin', 'user'] });
}

async function main() {
  await connectMongo();
  await ensureAdmin();

  const app = express();

  app.disable('x-powered-by');
  app.use(morgan('dev'));
  app.use(express.json({ limit: '1mb' }));

  app.set('trust proxy', 1);

  app.use(
    session({
      name: env.COOKIE_NAME,
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        mongoUrl: env.MONGODB_URI,
        collectionName: 'sessions'
      }),
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 30
      }
    })
  );

  app.get('/health', (req, res) => res.status(200).json({ ok: true }));
  app.use('/auth', routes);
  app.use('/admin', routes);

  app.use((err, req, res, next) => {
    res.status(500).json({ message: 'Internal error' });
  });

  app.listen(env.PORT, () => {
    const addr = mongoose.connection && mongoose.connection.name ? mongoose.connection.name : '';
    console.log(`Server listening on ${env.PORT} ${addr}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

