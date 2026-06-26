const express = require('express');
const { body } = require('express-validator');
const { register, login, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('username').trim().notEmpty().withMessage('username is required'),
    body('email').isEmail().withMessage('valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('password must be at least 6 characters'),
    body('role').optional().isIn(['user', 'admin']),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('valid email is required'),
    body('password').notEmpty().withMessage('password is required'),
  ],
  login
);

router.get('/me', authenticate, me);

module.exports = router;
