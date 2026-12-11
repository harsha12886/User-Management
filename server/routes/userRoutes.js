const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const { inMemoryStore, HttpError } = require('../store/inMemoryStore');

const router = express.Router();

const isMongoActive = (req) => req.app.locals.storageMode === 'MongoDB';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickUserFields = (body = {}) => {
  const fields = ['name', 'email', 'role', 'department', 'status', 'phone'];
  const payload = {};
  for (const field of fields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
};

const handleRouteError = (res, err) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      success: false,
      error: err.status === 409 ? 'Conflict' : 'Validation Error',
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err && err.code === 11000) {
    const duplicateEmail = err.keyValue?.email || '';
    return res.status(409).json({
      success: false,
      error: 'Conflict',
      message: duplicateEmail
        ? `A user with email "${duplicateEmail}" already exists.`
        : 'A user with this email already exists.',
    });
  }

  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: messages[0] || 'Invalid user payload.',
      details: messages,
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(404).json({
      success: false,
      error: 'Not Found',
      message: 'User not found.',
    });
  }

  console.error('Unhandled API error:', err);
  return res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: 'An unexpected error occurred while processing your request.',
  });
};

// POST /api/users — Create a new user
router.post('/', async (req, res) => {
  try {
    const payload = pickUserFields(req.body);
    const storageMode = req.app.locals.storageMode;

    const createdUser = isMongoActive(req)
      ? await User.create(payload)
      : await inMemoryStore.create(payload);

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      storageMode,
      data: createdUser,
    });
  } catch (err) {
    return handleRouteError(res, err);
  }
});

// GET /api/users — Read all users with optional ?search=, ?role=, ?status=
router.get('/', async (req, res) => {
  try {
    const { search, role, status } = req.query;
    const storageMode = req.app.locals.storageMode;
    let users;

    if (isMongoActive(req)) {
      const query = {};
      if (search && typeof search === 'string' && search.trim()) {
        const regex = new RegExp(escapeRegex(search.trim()), 'i');
        query.$or = [
          { name: regex },
          { email: regex },
          { department: regex },
          { phone: regex },
        ];
      }
      if (role && role !== 'All') {
        query.role = role;
      }
      if (status && status !== 'All') {
        query.status = status;
      }
      users = await User.find(query).sort({ createdAt: -1 }).lean();
    } else {
      users = await inMemoryStore.find({ search, role, status });
    }

    return res.status(200).json({
      success: true,
      count: users.length,
      storageMode,
      data: users,
    });
  } catch (err) {
    return handleRouteError(res, err);
  }
});

// GET /api/users/:id — Read a single user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const storageMode = req.app.locals.storageMode;

    if (isMongoActive(req) && !mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    const user = isMongoActive(req)
      ? await User.findById(id).lean()
      : await inMemoryStore.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      storageMode,
      data: user,
    });
  } catch (err) {
    return handleRouteError(res, err);
  }
});

// PUT /api/users/:id — Update user details
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const payload = pickUserFields(req.body);
    const storageMode = req.app.locals.storageMode;

    if (isMongoActive(req) && !mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    const updatedUser = isMongoActive(req)
      ? await User.findByIdAndUpdate(id, payload, {
          new: true,
          runValidators: true,
          context: 'query',
        }).lean()
      : await inMemoryStore.updateById(id, payload);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      storageMode,
      data: updatedUser,
    });
  } catch (err) {
    return handleRouteError(res, err);
  }
});

// DELETE /api/users/:id — Delete a user by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const storageMode = req.app.locals.storageMode;

    if (isMongoActive(req) && !mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    const deletedUser = isMongoActive(req)
      ? await User.findByIdAndDelete(id).lean()
      : await inMemoryStore.deleteById(id);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      storageMode,
      data: deletedUser,
    });
  } catch (err) {
    return handleRouteError(res, err);
  }
});

module.exports = router;
