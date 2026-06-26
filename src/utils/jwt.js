const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Sign a JWT containing user-specific details.
 * Payload includes: user id (sub), role, and an expiration time.
 */
function signToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };

  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

module.exports = { signToken, verifyToken };
