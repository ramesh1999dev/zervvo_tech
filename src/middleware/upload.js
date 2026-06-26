const multer = require('multer');
const config = require('../config/env');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Multer config for image uploads.
 * - Keeps the file in memory so we can post-process it with sharp.
 * - Validates the MIME type (images only).
 * - Enforces the max file size (default 5MB).
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.upload.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) {
      return cb(null, true);
    }
    const err = new Error('Invalid file type. Only image files are allowed.');
    err.status = 400;
    return cb(err);
  },
});

module.exports = upload;
module.exports.ALLOWED_MIME = ALLOWED_MIME;
