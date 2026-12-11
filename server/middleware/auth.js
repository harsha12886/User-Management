const crypto = require('crypto');

const safeCompare = (a, b) => {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

/**
 * HTTP Basic Authentication middleware protecting /api/users routes.
 * Expected header: Authorization: Basic <base64(username:password)>
 */
const basicAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message:
        'Missing or malformed Authorization header. Expected "Authorization: Basic <base64(username:password)>".',
    });
  }

  const base64Credentials = authHeader.slice('Basic '.length).trim();
  if (!base64Credentials) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Empty Basic Authentication credentials.',
    });
  }

  let decoded;
  try {
    decoded = Buffer.from(base64Credentials, 'base64').toString('utf8');
  } catch {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid Base64 encoding in Authorization header.',
    });
  }

  const separatorIndex = decoded.indexOf(':');
  if (separatorIndex === -1) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid Basic Authentication format. Expected username:password.',
    });
  }

  const username = decoded.slice(0, separatorIndex);
  const password = decoded.slice(separatorIndex + 1);

  const expectedUser = process.env.BASIC_AUTH_USER || 'admin';
  const expectedPass = process.env.BASIC_AUTH_PASS || 'admin123';

  if (!safeCompare(username, expectedUser) || !safeCompare(password, expectedPass)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid username or password for Basic Authentication.',
    });
  }

  req.authUser = username;
  return next();
};

module.exports = basicAuth;
