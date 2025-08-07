const morganLogger = require('morgan');
const bodyParser = require('body-parser');
const cors = require('cors');

module.exports = (app) => {
  app.use(morganLogger('dev'));
  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(bodyParser.json());
  app.use(cors());
  // app.use((err, req, res, next) => {
  //   console.error(err.stack);

  //   // ถ้ามี status ที่เรากำหนดมาแล้ว (เช่นจาก Validation) ก็ใช้
  //   const status = err.status || 500;
  //   const message = err.message || 'Internal Server Error';

  //   res.status(status).json({ message });
  // });
};
