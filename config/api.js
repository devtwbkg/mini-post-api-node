const morganLogger = require('morgan');
const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const path = require('path');

module.exports = (app) => {
  app.use(morganLogger('dev'));
  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(bodyParser.json());
  app.use(cors());
  app.use('/uploads/images', express.static(path.join(__dirname, '../uploads/images')));
};
