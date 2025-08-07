const { ADMIN_USER, ADMIN_PASSWORD } = require('../config/constants');
const { User } = require('../models');

module.exports = {
  up: () =>
    User.findOrCreate({
      where: { username: ADMIN_USER },
      defaults: {
        username: ADMIN_USER,
        password: ADMIN_PASSWORD,
        isActive: true,
        // role: ROLES.ADMIN,
      },
    }),

  down: () =>
    User.delete({
      where: { username: ADMIN_USER },
    }),
};
