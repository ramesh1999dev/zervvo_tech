const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 10;

function sanitize(user) {
  const { id, username, email, role, createdAt } = user;
  return { id, username, email, role, createdAt };
}

/**
 * POST /api/auth/register
 * Creates a user with a bcrypt-hashed password.
 */
async function register(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, email, password, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      username,
      email,
      password: hashed,
      role: role === 'admin' ? 'admin' : 'user',
    });

    return res.status(201).json({
      message: 'User registered successfully',
      user: sanitize(user),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Verifies email + password and returns a JWT.
 */
async function login(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: sanitize(user),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user's info from the token context.
 */
async function me(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ user: sanitize(user) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, me };
