const sequelize = require('../config/database');
const User = require('./user');
const Author = require('./author');
const Book = require('./book');

// One-to-many: an Author has many Books, a Book belongs to one Author.
Author.hasMany(Book, {
  foreignKey: 'authorId',
  as: 'books',
  onDelete: 'CASCADE',
});
Book.belongsTo(Author, {
  foreignKey: 'authorId',
  as: 'author',
});

module.exports = {
  sequelize,
  User,
  Author,
  Book,
};
