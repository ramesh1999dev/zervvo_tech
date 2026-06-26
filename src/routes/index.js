const express = require('express');
const authRoutes = require('./authRoutes');
const authorRoutes = require('./authorRoutes');
const bookRoutes = require('./bookRoutes');
const uploadRoutes = require('./uploadRoutes');
const { authenticate } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/authors', authorRoutes);
router.use('/books', bookRoutes);
router.use('/upload', uploadRoutes);

/**
 * Demo of a generic protected + rate-limited API endpoint.
 * Requires a valid JWT and is limited per-user via Redis.
 */
router.get('/protected/data', authenticate, rateLimiter({ bucket: 'api' }), (req, res) => {
  res.json({
    message: 'You reached a protected, rate-limited endpoint.',
    user: req.user,
    data: [1, 2, 3, 4, 5],
  });
});

module.exports = router;
