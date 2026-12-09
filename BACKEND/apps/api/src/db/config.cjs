'use strict';
require('dotenv/config');

const url = process.env.DATABASE_URL;

module.exports = {
  development: {
    url,
    dialect: 'postgres',
    dialectOptions: { ssl: false },
  },
  test: {
    url,
    dialect: 'postgres',
    dialectOptions: { ssl: false },
  },
  production: {
    url,
    dialect: 'postgres',
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
  },
};

