const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/authorController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public reads
router.get('/', ctrl.listAuthors);
router.get('/:id', ctrl.getAuthor);

// Protected writes (JWT required)
router.post(
  '/',
  authenticate,
  [body('name').trim().notEmpty().withMessage('name is required')],
  ctrl.createAuthor
);

router.put(
  '/:id',
  authenticate,
  [body('name').optional().trim().notEmpty().withMessage('name cannot be empty')],
  ctrl.updateAuthor
);

router.delete('/:id', authenticate, ctrl.deleteAuthor);

module.exports = router;
