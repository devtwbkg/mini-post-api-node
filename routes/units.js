const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const { DEFAULT_PER_PAGE_COUNT, JWT_BEARER } = require('../config/constants');
const { Unit } = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');
const { convertOrder } = require('../helpers/orderBy');


router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} Paginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Unit>} data
 */

/**
 * GET /api/units
 * @summary Get Units list
 * @tags Units
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {Paginated} 200 - Units paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  

  const sortBy = convertOrder(sort);
  Unit.findAndCountAll({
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
 * @typedef {object} UnitCreationData
 * @property {string} name
 * @property {integer} qty
 */

/**
 * POST /api/units
 * @summary Create new Unit
 * @tags Units
 * @security JWT
 * @param {UnitCreationData} request.body.required - Unit data
 * @return {Unit} 200 - Created Unit
 */
router.post('/', (req, res, next) => {
  console.log("body", req.body)
  Unit.create(pick(req.body, ['name', 'qty', 'isActive']))
    .then((unit) => res.json(unit))
    .catch(next);
});

/**
 * GET /api/units/{id}
 * @summary Get single Unit
 * @tags Units
 * @security JWT
 * @param {integer} id.path.required
 * @return {Unit} 200 - Unit
 */
router.get('/:id', (req, res, next) =>
  Unit.findByPk(req.params.id)
    .then((unit) => res.json(unit))
    .catch(next)
);

/**
 * PATCH /api/units/{id}
 * @summary Update single Unit
 * @tags Units
 * @security JWT
 * @param {integer} id.path.required
 * @param {UnitCreationData} request.body.required
 * @return {Unit} 200 - Updated Unit
 */
router.patch('/:id', (req, res, next) =>
  Unit.update(pick(req.body, ['name', 'qty', 'isActive']), {
    where: { id: req.params.id },
    returning: true,
  })
    .then(([, [unit]]) => res.json(unit))
    .catch(next)
); 

/**
 * DELETE /api/units/{id}
 * @summary Delete single Unit
 * @tags Units
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Unit.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
