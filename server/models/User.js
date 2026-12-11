const mongoose = require('mongoose');

const USER_ROLES = ['Admin', 'Manager', 'Developer', 'Intern'];
const USER_STATUSES = ['Active', 'Inactive', 'Pending'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: `Role must be one of: ${USER_ROLES.join(', ')}`,
      },
      default: 'Intern',
    },
    department: {
      type: String,
      trim: true,
      default: 'Engineering',
    },
    status: {
      type: String,
      enum: {
        values: USER_STATUSES,
        message: `Status must be one of: ${USER_STATUSES.join(', ')}`,
      },
      default: 'Active',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
module.exports.USER_ROLES = USER_ROLES;
module.exports.USER_STATUSES = USER_STATUSES;
module.exports.EMAIL_REGEX = EMAIL_REGEX;
