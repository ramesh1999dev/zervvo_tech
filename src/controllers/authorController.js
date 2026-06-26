const { validationResult } = require('express-validator');
const { Author, Book } = require('../models');

async function listAuthors(req, res, next) {
  try {
    const authors = await Author.findAll({
      include: [{ model: Book, as: 'books' }],
      order: [['id', 'ASC']],
    });
    return res.json({ authors });
  } catch (err) {
    return next(err);
  }
}

async function getAuthor(req, res, next) {
  try {
    const author = await Author.findByPk(req.params.id, {
      include: [{ model: Book, as: 'books' }],
    });
    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }
    return res.json({ author });
  } catch (err) {
    return next(err);
  }
}

async function createAuthor(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { name, bio } = req.body;
    const author = await Author.create({ name, bio });
    return res.status(201).json({ author });
  } catch (err) {
    return next(err);
  }
}

async function updateAuthor(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const author = await Author.findByPk(req.params.id);
    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }
    const { name, bio } = req.body;
    if (name !== undefined) author.name = name;
    if (bio !== undefined) author.bio = bio;
    await author.save();
    return res.json({ author });
  } catch (err) {
    return next(err);
  }
}

async function deleteAuthor(req, res, next) {
  try {
    const author = await Author.findByPk(req.params.id);
    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }
    await author.destroy();
    return res.json({ message: 'Author deleted' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listAuthors,
  getAuthor,
  createAuthor,
  updateAuthor,
  deleteAuthor,
};
