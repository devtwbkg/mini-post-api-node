const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const {
  DEFAULT_PER_PAGE_COUNT,
  BEARER_KEY,
  JWT_BEARER,
} = require('../config/constants');
const { Customer } = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} CustomerPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Customer>} data
 */

/**
 * GET /api/customers
 * @summary Get Customers list
 * @tags Customers
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {CustomerPaginated} 200 - Customers paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  
  Customer.findAndCountAll({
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
 * @typedef {object} CustomerCreationData
 * @property {string} name
 * @property {string} customerCode
 */

/**
 * POST /api/customers
 * @summary Create new Customer
 * @tags Customers
 * @security JWT
 * @param {CustomerCreationData} request.body.required - Customer data
 * @return {Customer} 200 - Created Customer
 */
router.post('/', async (req, res, next) => {
  try {
    const lastId = (await Customer.max('id')) || 0;
    console.log('customerId lastId', lastId);

    const customerId = Customer.generateCustomId(lastId + 1); // Use lastId + 1 for new record
    console.log('customerId ', customerId);

    // Set customerCode with the generated ID
    const customerData = {
      ...pick(req.body, ['name']),
      customerCode: customerId,
    };

    const customer = await Customer.create(customerData);
    res.json(customer);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/customers/{id}
 * @summary Get single Customer
 * @tags Customers
 * @security JWT
 * @param {integer} id.path.required
 * @return {Customer} 200 - Customer
 */
router.get('/:id', (req, res, next) =>
  Customer.findByPk(req.params.id)
    .then((customer) => res.json(customer))
    .catch(next)
);

/**
 * PATCH /api/customers/{id}
 * @summary Update single Customer
 * @tags Customers
 * @security JWT
 * @param {integer} id.path.required
 * @param {CustomerCreationData} request.body.required
 * @return {Customer} 200 - Updated Customer
 */
router.patch('/:id', (req, res, next) =>
  Customer.update(pick(req.body, ['name', 'isActive']), {
    where: { id: req.params.id },
    returning: true,
  })
    .then(([count, [customer]]) => res.json(customer))
    .catch(next)
);

/**
 * DELETE /api/customers/{id}
 * @summary Delete single Customer
 * @tags Customers
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Customer.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
