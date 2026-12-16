const path = require('path');

module.exports = {
  rootDir: path.resolve(__dirname, '../..'),
  roots: ['<rootDir>/qa/automated-tests/unit'],
  testEnvironment: 'node',
};
