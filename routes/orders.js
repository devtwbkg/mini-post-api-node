const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { DEFAULT_PER_PAGE_COUNT, JWT_BEARER } = require('../config/constants');
const { Order } = require('../models');

const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} OrderPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Order>} data
 */

/**
 * GET /api/orders
 * @summary Get Orders list
 * @tags Orders
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {OrderPaginated} 200 - Orders paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  
  Order.findAndCountAll({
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
 * @typedef {object} OrderCreationData
 * @property {string} customerId
 * @property {string} orderStatus
 * @property {string} paymentMethod
 * @property {string} shippingMethod
 * @property {integer} redeemPoint
 * @property {string} usePromoCode
 */

/**
 * POST /api/orders
 * @summary Create new Order
 * @tags Orders
 * @security JWT
 * @param {OrderCreationData} request.body.required - Order data
 * @return {Order} 200 - Created Order
 */
router.post('/', (req, res, next) => {
  Order.create(
    pick(req.body, [
      'customerId',
      'orderStatus',
      'paymentMethod',
      'shippingMethod',
      'redeemPoint',
      'usePromoCode',
    ])
  )
    .then((order) => res.json(order))
    .catch(next);
});

/**
 * GET /api/orders/{id}
 * @summary Get single Order
 * @tags Orders
 * @security JWT
 * @param {integer} id.path.required
 * @return {Order} 200 - Order
 */
router.get('/:id', (req, res, next) =>
  Order.findByPk(req.params.id)
    .then((order) => res.json(order))
    .catch(next)
);

/**
 * PATCH /api/orders/{id}
 * @summary Update single Order
 * @tags Orders
 * @security JWT
 * @param {integer} id.path.required
 * @param {OrderCreationData} request.body.required
 * @return {Order} 200 - Updated Order
 */
router.patch('/:id', (req, res, next) =>
  Order.update(
    pick(req.body, [
      'customerId',
      'orderStatus',
      'paymentMethod',
      'shippingMethod',
      'redeemPoint',
      'usePromoCode',
    ]),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [order]]) => res.json(order))
    .catch(next)
);

/**
 * DELETE /api/orders/{id}
 * @summary Delete single Order
 * @tags Orders
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Order.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
