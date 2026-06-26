const multer = require('multer');

/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  // Multer-specific errors (e.g. file too large)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size exceeded.' });
    }
    return res.status(400).json({ message: err.message });
  }

  // Validation / known client errors
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
}

function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

module.exports = { errorHandler, notFound };
