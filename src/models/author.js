const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Author = sequelize.define(
  'Author',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'authors',
    timestamps: true,
  }
);

module.exports = Author;
