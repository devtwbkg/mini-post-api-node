const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const { DEFAULT_PER_PAGE_COUNT, JWT_BEARER } = require('../config/constants');
const { BlackList } = require('../models');
const { convertOrder } = require('../helpers/orderBy');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(`${JWT_BEARER}`));

/**
 * @typedef {object} BlackListPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<BlackList>} data
 */

/**
 * GET /api/black-lists
 * @summary Get BlackLists list
 * @tags BlackLists
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {BlackListPaginated} 200 - BlackLists paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);

  const sortBy = convertOrder(sort);
  BlackList.findAndCountAll({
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
 * @typedef {object} BlackListCreationData
 * @property {string} customerId
 * @property {string} dealerId
 * @property {string} name
 * @property {string} remark
 */

/**
 * POST /api/black-lists
 * @summary Create new BlackList
 * @tags BlackLists
 * @security JWT
 * @param {BlackListCreationData} request.body.required - BlackList data
 * @return {BlackList} 200 - Created BlackList
 */
router.post('/', (req, res, next) => {
  BlackList.create(pick(req.body, ['customerId', 'dealerId', 'name', 'remark']))
    .then((blackList) => res.json(blackList))
    .catch(next);
});

/**
 * GET /api/black-lists/{id}
 * @summary Get single BlackList
 * @tags BlackLists
 * @security JWT
 * @param {integer} id.path.required
 * @return {BlackList} 200 - BlackList
 */
router.get('/:id', (req, res, next) =>
  BlackList.findByPk(req.params.id)
    .then((blackList) => res.json(blackList))
    .catch(next)
);

/**
 * PATCH /api/black-lists/{id}
 * @summary Update single BlackList
 * @tags BlackLists
 * @security JWT
 * @param {integer} id.path.required
 * @param {BlackListCreationData} request.body.required
 * @return {BlackList} 200 - Updated BlackList
 */
router.patch('/:id', (req, res, next) =>
  BlackList.update(
    pick(req.body, ['customerId', 'dealerId', 'name', 'remark']),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [blackList]]) => res.json(blackList))
    .catch(next)
);

/**
 * DELETE /api/black-lists/{id}
 * @summary Delete single BlackList
 * @tags BlackLists
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  BlackList.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
