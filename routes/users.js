const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const { User } = require('../models');
const { createAndSaveAuthTokens } = require('../helpers/tokens');
const {
  DEFAULT_PER_PAGE_COUNT,
  BEARER_KEY,
  JWT_BEARER,
} = require('../config/constants');

const { getPagingData, getPagination } = require('../helpers/pagination');
const { convertOrder } = require('../helpers/orderBy');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} UserData
 * @property {string} username
 * @property {string} password
 */
/**
 * @typedef {object} ChangePasswordData
 * @property {string} currentPassword
 * @property {string} newPassword
 */

/**
 * GET /api/users
 * @summary Get users list
 * @tags users
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {Paginated} 200 - users paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  

  const sortBy = convertOrder(sort);
  User.findAndCountAll({
    where: {
      username: {
        [Op.like]: `%${q}%`,
      },
    },
    offset,
    limit,
    order: sortBy,
  })
    .then(({ count, rows }) => {
      const response = getPagingData(rows, count, pageIndex, limit);
      res.json({
        pageIndex,
        ...response,
      });
    })
    .catch(next);
});

/**
 * POST /api/users
 * @summary Create new User
 * @tags users
 * @security JWT
 * @param {UserData} request.body.required - User data
 * @return {User} 200 - Created User
 */
router.post('/', (req, res, next) => {
  User.create({
    username: req.body.username,
    password: req.body.password,
  })
    .then((user) => createAndSaveAuthTokens(user, req))
    .then((tokenData) => res.json(tokenData))
    .catch(next);
});

/**
 * GET /api/users/{id}
 * @summary Get single User
 * @tags users
 * @security JWT
 * @param {integer} id.path.required
 * @return {User} 200 - User
 */
router.get('/:id', (req, res, next) =>
  User.findByPk(req.params.id)
    .then((User) => res.json(User))
    .catch(next)
);

/**
 * PATCH /api/users/{id}/change-password
 * @summary Update single User
 * @tags users
 * @security JWT
 * @param {integer} id.path.required
 * @param {ChangePasswordData} request.body.required
 * @return {User} 200 - Updated User
 */
router.patch('/:id/change-password', async (req, res, next) => {
  try {
    // First, find the user by primary key
    const user = await User.findByPk(req.params.id);

    // If user doesn't exist, return 404
    if (!user) {
      return res.status(404).json({ key: 'userNotFound' });
    }

    // Check if currentPassword was provided and verify it
    if (req.body.currentPassword) {
      // Compare the provided current password with stored password
      // This assumes you have a method to verify password - adjust based on your authentication setup
      const isPasswordValid = user.isEqualPassword(req.body.currentPassword);

      if (!isPasswordValid) {
        return res.status(400).json({ key: 'currentPasswordIsIncorrect' });
      }

      // If we're updating the password, we'll include it in the update
      if (req.body.newPassword) {
        // Update with both isActive and the new password
        const [count, [updatedUser]] = await User.update(
          {
            isActive: req.body.isActive,
            password: req.body.newPassword,
          },
          {
            where: { id: req.params.id },
            returning: true,
          }
        );
        return res.json(updatedUser);
      }
    }

    // If we're only updating isActive (no password change)
    const [count, [updatedUser]] = await User.update(
      { isActive: req.body.isActive },
      {
        where: { id: req.params.id },
        returning: true,
      }
    );

    return res.json(updatedUser);
  } catch (error) {
    next(error);
  }
});
/**
 * PATCH /api/users/{id}
 * @summary Update single User
 * @tags users
 * @security JWT
 * @param {integer} id.path.required
 * @param {UserData} request.body.required
 * @return {User} 200 - Updated User
 */
 router.patch('/:id', (req, res, next) =>
   User.update(pick(req.body, ['isActive']), {
     where: { id: req.params.id },
     returning: true,
   })
     .then(([count, [User]]) => res.json(User))
     .catch(next)
 );

/**
 * DELETE /api/users/{id}
 * @summary Delete single User
 * @tags users
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  User.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
