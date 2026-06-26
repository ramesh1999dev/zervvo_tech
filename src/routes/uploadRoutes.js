const express = require('express');
const upload = require('../middleware/upload');
const { uploadImage } = require('../controllers/uploadController');
const { authenticate } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter');

const router = express.Router();

// JWT required + per-user rate limit + single image file.
router.post(
  '/',
  authenticate,
  rateLimiter({ bucket: 'upload' }),
  upload.single('image'),
  uploadImage
);

module.exports = router;
