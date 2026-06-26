const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/bookController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public reads
router.get('/', ctrl.listBooks);
router.get('/:id', ctrl.getBook);

// Protected writes (JWT required)
router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty().withMessage('title is required'),
    body('authorId').isInt().withMessage('authorId (integer) is required'),
    body('publishedYear').optional().isInt({ min: 0 }),
  ],
  ctrl.createBook
);

router.put(
  '/:id',
  authenticate,
  [
    body('title').optional().trim().notEmpty().withMessage('title cannot be empty'),
    body('authorId').optional().isInt(),
    body('publishedYear').optional().isInt({ min: 0 }),
  ],
  ctrl.updateBook
);

router.delete('/:id', authenticate, ctrl.deleteBook);

module.exports = router;
