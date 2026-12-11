const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const basicAuth = require('./middleware/auth');
const userRoutes = require('./routes/userRoutes');
const User = require('./models/User');
const { inMemoryStore } = require('./store/inMemoryStore');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/user_management';

app.locals.storageMode = 'In-Memory Fallback';

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  const storageMode = app.locals.storageMode;
  const mongoConnected = storageMode === 'MongoDB';

  let userCount = 0;
  try {
    userCount = mongoConnected ? await User.countDocuments() : await inMemoryStore.count();
  } catch {
    userCount = await inMemoryStore.count();
  }

  return res.status(200).json({
    success: true,
    status: 'ok',
    service: 'User Management API',
    storageMode,
    mongoConnected,
    userCount,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/users', basicAuth, userRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
});

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Malformed JSON request body.',
    });
  }
  console.error('Server error:', err);
  return res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: 'Unexpected server error.',
  });
});

const connectDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 2500,
    });
    app.locals.storageMode = 'MongoDB';
    console.log(`[DB] Connected to MongoDB at ${MONGO_URI}`);
  } catch (err) {
    app.locals.storageMode = 'In-Memory Fallback';
    console.warn(
      `[DB] MongoDB unreachable (${err.message}). Activated In-Memory Fallback seeded with 5 sample users.`
    );
  }
  return app.locals.storageMode;
};

const startServer = async () => {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(
      `[API] User Management server listening on http://localhost:${PORT} (${app.locals.storageMode})`
    );
  });
  return server;
};

if (require.main === module) {
  startServer();
}

module.exports = { app, connectDatabase, startServer };
