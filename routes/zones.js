const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const {
  DEFAULT_PER_PAGE_COUNT,
  BEARER_KEY,
  JWT_BEARER,
} = require('../config/constants');
const { Zone } = require('../models');

const { getPagingData, getPagination } = require('../helpers/pagination');
const { convertOrder } = require('../helpers/orderBy');

router.all('*', passport.authenticate(JWT_BEARER));


/**
 * @typedef {object} Paginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Zone>} data
 */

/**
 * GET /api/zones
 * @summary Get Zones list
 * @tags Zones
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {Paginated} 200 - Zones paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);

  const sortBy = convertOrder(sort);
  Zone.findAndCountAll({
    where: {
      name: {
        [Op.like]: `%${q}%`,
      },
      location: {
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
 * @typedef {object} ZoneCreationData
 * @property {string} name
 * @property {string} location
 */

/**
 * POST /api/zones
 * @summary Create new Zone
 * @tags Zones
 * @security JWT
 * @param {ZoneCreationData} request.body.required - Zone data
 * @return {Zone} 200 - Created Zone
 */
router.post('/', (req, res, next) => {
  Zone.create(pick(req.body, ['name', 'location', 'isActive']))
    .then((zone) => res.json(zone))
    .catch(next);
});


/**
 * GET /api/zones/{id}
 * @summary Get single Zone
 * @tags Zones
 * @security JWT
 * @param {integer} id.path.required
 * @return {Zone} 200 - Zone
 */
router.get('/:id', (req, res, next) =>
  Zone.findByPk(req.params.id)
    .then((zone) => res.json(zone))
    .catch(next)
);

/**
 * PATCH /api/zones/{id}
 * @summary Update single Zone
 * @tags Zones
 * @security JWT
 * @param {integer} id.path.required
 * @param {ZoneCreationData} request.body.required
 * @return {Zone} 200 - Updated Zone
 */
router.patch('/:id', (req, res, next) =>
  Zone.update(
    pick(req.body, [
      'name',
      'location',
      'isActive',
    ]),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [zone]]) => res.json(zone))
    .catch(next)
);

/**
 * DELETE /api/zones/{id}
 * @summary Delete single Zone
 * @tags Zones
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Zone.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
