const { validationResult } = require('express-validator');
const { Book, Author } = require('../models');

async function listBooks(req, res, next) {
  try {
    const books = await Book.findAll({
      include: [{ model: Author, as: 'author' }],
      order: [['id', 'ASC']],
    });
    return res.json({ books });
  } catch (err) {
    return next(err);
  }
}

async function getBook(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id, {
      include: [{ model: Author, as: 'author' }],
    });
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    return res.json({ book });
  } catch (err) {
    return next(err);
  }
}

async function createBook(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { title, description, publishedYear, authorId } = req.body;

    const author = await Author.findByPk(authorId);
    if (!author) {
      return res.status(400).json({ message: 'authorId does not reference an existing author' });
    }

    const book = await Book.create({ title, description, publishedYear, authorId });
    return res.status(201).json({ book });
  } catch (err) {
    return next(err);
  }
}

async function updateBook(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const { title, description, publishedYear, authorId } = req.body;

    if (authorId !== undefined) {
      const author = await Author.findByPk(authorId);
      if (!author) {
        return res.status(400).json({ message: 'authorId does not reference an existing author' });
      }
      book.authorId = authorId;
    }
    if (title !== undefined) book.title = title;
    if (description !== undefined) book.description = description;
    if (publishedYear !== undefined) book.publishedYear = publishedYear;

    await book.save();
    return res.json({ book });
  } catch (err) {
    return next(err);
  }
}

async function deleteBook(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    await book.destroy();
    return res.json({ message: 'Book deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
};
