const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const {
  DEFAULT_PER_PAGE_COUNT,
  BEARER_KEY,
  JWT_BEARER,
} = require('../config/constants');
const { Dealer } = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} DealerPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Dealer>} data
 */

/**
 * GET /api/dealers
 * @summary Get Dealers list
 * @tags Dealers
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {DealerPaginated} 200 - Dealers paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  
  Dealer.findAndCountAll({
    offset,
    limit,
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
 * @typedef {object} DealerCreationData
 * @property {string} name
 * @property {string} contact
 * @property {string} phoneNumber
 * @property {string} address
 */

/**
 * POST /api/dealers
 * @summary Create new Dealer
 * @tags Dealers
 * @security JWT
 * @param {DealerCreationData} request.body.required - Dealer data
 * @return {Dealer} 200 - Created Dealer
 */
router.post('/', (req, res, next) => {
  Dealer.create(
    pick(req.body, ['name', 'contact', 'phoneNumber', 'address', 'isActive'])
  )
    .then((dealer) => res.json(dealer))
    .catch(next);
});

/**
 * GET /api/dealers/{id}
 * @summary Get single Dealer
 * @tags Dealers
 * @security JWT
 * @param {integer} id.path.required
 * @return {Dealer} 200 - Dealer
 */
router.get('/:id', (req, res, next) =>
  Dealer.findByPk(req.params.id)
    .then((dealer) => res.json(dealer))
    .catch(next)
);

/**
 * PATCH /api/dealers/{id}
 * @summary Update single Dealer
 * @tags Dealers
 * @security JWT
 * @param {integer} id.path.required
 * @param {DealerCreationData} request.body.required
 * @return {Dealer} 200 - Updated Dealer
 */
router.patch('/:id', (req, res, next) =>
  Dealer.update(
    pick(req.body, ['name', 'contact', 'phoneNumber', 'address', 'isActive']),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [dealer]]) => res.json(dealer))
    .catch(next)
);

/**
 * DELETE /api/dealers/{id}
 * @summary Delete single Dealer
 * @tags Dealers
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Dealer.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
