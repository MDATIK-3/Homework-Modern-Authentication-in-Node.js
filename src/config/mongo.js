const mongoose = require('mongoose');
const env = require('./env');

async function connectMongo() {
  const uri = env.MONGODB_URI;
  await mongoose.connect(uri, {
    dbName: undefined
  });
}

module.exports = { connectMongo };

