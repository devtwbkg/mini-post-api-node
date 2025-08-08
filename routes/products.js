const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const { DEFAULT_PER_PAGE_COUNT, JWT_BEARER } = require('../config/constants');
const { sequelize } = require('../config/db');
const { convertOrder } = require('../helpers/orderBy');
const {
  Product,
  Unit,
  Category,
  Images,
  Zone,
  ProductLog,
} = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} ProductPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Product>} data
 */

/**
 * GET /api/products
 * @summary Get Products list
 * @tags Products
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {ProductPaginated} 200 - Products paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';
  const categoryId = req.query.categoryId ?? 0;

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  

  const sortBy = convertOrder(sort);
  Product.findAndCountAll({
    include: [
      {
      model: Images,
      as: 'images',
      where: {
        entityType: 'product',
        isActive: true,
      },
      required: false,
    },
      { model: Unit, as: 'unit' },
      { model: Category, as: 'category' },
      { model: Zone, as: 'zone' },
    ],
    where: {
      name: {
        [Op.like]: `%${q}%`,
      },
      ...(categoryId != 0 && { categoryId }),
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
 * @typedef {object} ProductCreationData
 * @property {string} code
 * @property {string} name
 * @property {string} description
 * @property {integer} qty
 * @property {number} costPrice
 * @property {number} retailPrice
 * @property {number} wholesalePrice
 * @property {number} imageId
 * @property {number} categoryId
 * @property {number} zoneId
 * @property {number} unitId
 * @property {string} expiredDate
 */

/**
 * POST /api/products
 * @summary Create new Product
 * @tags Products
 * @security JWT
 * @param {ProductCreationData} request.body.required - Product data
 * @return {Product} 200 - Created Product
 */
router.post('/', async (req, res) => {
  const transaction = await sequelize.transaction();
  console.log('req ', req.body);

  req.body.canExpire = true;
  if (req.body.expiredDate === null || req.body.expiredDate === undefined) {
    req.body.canExpire = false;
  }
  try {
    const unit = await Unit.findByPk(req.body.unitId);
    if (unit === null || unit === undefined) {
      throw new Error('unit id cannot be null.');
    }
    console.log('req ', req.body);
    const product = await Product.create(
      pick(req.body, [
        'code',
        'name',
        'description',
        'qty',
        'costPrice',
        'retailPrice',
        'wholesalePrice',
        'imageId',
        'categoryId',
        'zoneId',
        'unitId',
        'canExpire',
        'expiredDate',
      ]),
      { transaction }
    );
    if (product === null || product === undefined) {
      throw new Error('can not save product.');
    }

    const log = {
      productId: product.id,
      costPrice: req.body.costPrice,
      qty: req.body.qty,
      actionType: 'create',
    };
    const savedLog = await ProductLog.create(
      pick(log, ['productId', 'qty', 'costPrice', 'actionType']),
      {
        transaction,
      }
    );

    if (savedLog === null || savedLog === undefined) {
      throw new Error('can not save savedLog.');
    }

    await transaction.commit();

    return res.json(product);
  } catch (error) {
    await transaction.rollback();
    throw new Error(error);
  }
});

/**
 * GET /api/products/{id}
 * @summary Get single Product
 * @tags Products
 * @security JWT
 * @param {integer} id.path.required
 * @return {Product} 200 - Product
 */
router.get('/:id', (req, res, next) =>
  Product.findByPk(req.params.id)
    .then((product) => res.json(product))
    .catch(next)
);

/**
 * PATCH /api/products/{id}
 * @summary Update single Product
 * @tags Products
 * @security JWT
 * @param {integer} id.path.required
 * @param {ProductCreationData} request.body.required
 * @return {Product} 200 - Updated Product
 */
router.patch('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const product = await Product.update(
      pick(req.body, [
        'name',
        'code',
        'description',
        'qty',
        'costPrice',
        'retailPrice',
        'wholesalePrice',
        'imageId',
        'categoryId',
        'zoneId',
        'unitId',
        'expiredDate',
        'canExpire',
      ]),
      {
        where: { id: req.params.id },
        returning: true,
      }
    );
    const log = {
      productId: req.params.id,
      costPrice: req.body.costPrice,
      qty: req.body.qty,
      actionType: 'update',
    };
    const savedLog = await ProductLog.create(
      pick(log, ['productId', 'qty', 'costPrice', 'actionType']),
      {
        transaction,
      }
    );

    if (savedLog === null || savedLog === undefined) {
      throw new Error('can not save savedLog.');
    }

    await transaction.commit();

    return res.json(product);
  } catch (error) {
    await transaction.rollback();
    throw new Error(error);
  }
});

/**
 * DELETE /api/products/{id}
 * @summary Delete single Product
 * @tags Products
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Product.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
