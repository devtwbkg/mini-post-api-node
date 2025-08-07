const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');

const { Op } = require('sequelize');
const {
  DEFAULT_PER_PAGE_COUNT,
  BEARER_KEY,
  JWT_BEARER,
} = require('../config/constants');
const { Category } = require('../models');

const { getPagingData, getPagination } = require('../helpers/pagination');

const { convertOrder } = require('../helpers/orderBy');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} CategoryPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Category>} data
 */

/**
 * GET /api/categories
 * @summary Get Categories list
 * @tags Categories
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {CategoryPaginated} 200 - Categories paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
 
  const sortBy = convertOrder(sort);
  Category.findAndCountAll({
    where: {
      name: {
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
 * @typedef {object} CategoryCreationData
 * @property {string} name
 */

/**
 * POST /api/categories
 * @summary Create new Category
 * @tags Categories
 * @security JWT
 * @param {CategoryCreationData} request.body.required - Category data
 * @return {Category} 200 - Created Category
 */
router.post('/', (req, res, next) => {
  Category.create(pick(req.body, ['name', 'isActive']))
    .then((category) => res.json(category))
    .catch(next);
});

/**
 * GET /api/categories/{id}
 * @summary Get single Category
 * @tags Categories
 * @security JWT
 * @param {integer} id.path.required
 * @return {Category} 200 - Category
 */
router.get('/:id', (req, res, next) =>
  Category.findByPk(req.params.id)
    .then((category) => res.json(category))
    .catch(next)
);

/**
 * PATCH /api/categories/{id}
 * @summary Update single Category
 * @tags Categories
 * @security JWT
 * @param {integer} id.path.required
 * @param {CategoryCreationData} request.body.required
 * @return {Category} 200 - Updated Category
 */
router.patch('/:id', (req, res, next) =>
  Category.update(pick(req.body, ['name', 'isActive']), {
    where: { id: req.params.id },
    returning: true,
  })
    .then(([count, [category]]) => res.json(category))
    .catch(next)
);

/**
 * DELETE /api/categories/{id}
 * @summary Delete single Category
 * @tags Categories
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Category.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
