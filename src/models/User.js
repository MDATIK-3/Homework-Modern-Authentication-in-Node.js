const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    roles: { type: [String], required: true, default: ['user'] }
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function () {
  return {
    id: String(this._id),
    email: this.email,
    roles: Array.isArray(this.roles) ? this.roles : []
  };
};

const User = mongoose.model('User', userSchema);

module.exports = { User };

