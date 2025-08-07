const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const { DEFAULT_PER_PAGE_COUNT, JWT_BEARER } = require('../config/constants');
const { CartProduct, Product, Cart } = require('../models');
const { sequelize } = require('../config/db');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * @typedef {object} CartProductPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<CartProduct>} data
 */

/**
 * GET /api/cart-products
 * @summary Get CartProducts list
 * @tags CartProducts
 * @security JWT
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {CartProductPaginated} 200 - CartProducts paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  
  CartProduct.findAndCountAll({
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
 * @typedef {object} CartProductCreationData
 * @property {string} cartId
 * @property {string} productId
 * @property {integer} qty
 * @property {number} retailPrice
 * @property {number} costPrice
 * @property {number} discount
 */

/**
 * POST /api/cart-products
 * @summary Create new CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {CartProductCreationData} request.body.required - CartProduct data
 * @return {Cart} 200 - Created CartProduct
 */
router.post('/', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { productId, cartId, qty, fullCart } = req.body;

    const product = await Product.findByPk(productId, {
      lock: transaction.LOCK.UPDATE, // 🔒 ป้องกัน race condition
      transaction,
    });
    if (!product)
      return res.status(404).json({ message: 'product not found.' });
    if (product.qty < qty)
      return res.status(400).json({ message: `stock ${product.qty} < ${qty}` });

    const cart = await Cart.findByPk(cartId);
    if (!cart) return res.status(404).json({ message: 'cart not found.' });

    let productCart = await CartProduct.findOne({
      where: { cartId, productId },
      transaction,
    });

    if (productCart) {
      productCart.qty += qty;
      productCart.retailPrice = product.retailPrice;
      productCart.costPrice = product.costPrice;
      productCart.discount = product.discount;
      await productCart.save({ transaction });
    } else {
      productCart = await CartProduct.create(
        {
          cartId,
          productId,
          qty,
          retailPrice: product.retailPrice,
          costPrice: product.costPrice,
          discount: product.discount,
        },
        { transaction }
      );
    }

    await transaction.commit();

    if (fullCart) {
      const updatedCart = await Cart.findByPk(cartId, {
        include: [
          {
            model: CartProduct,
            as: 'cartItems',
            include: { model: Product, as: 'product' },
          },
        ],
      });
      return res.json(updatedCart);
    }

    const updatedProductCart = await CartProduct.findByPk(productCart.id, {
      include: { model: Product, as: 'product' },
    });
    return res.json(updatedProductCart);
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

/**
 * GET /api/cart-products/cart/{cartId}
 * @summary Get single CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {integer} id.path.required
 * @return {CartProduct[]} 200 - CartProduct
 */
router.get('/cart/:id', (req, res, next) => {
  CartProduct.findAll({
    where: { cartId: req.params.id },
    include: [{ model: Product, as: 'product' }], // ถ้าต้องการ join ข้อมูลสินค้า
  })
    .then((cartProducts) => res.json(cartProducts))
    .catch(next);
});

/**
 * GET /api/cart-products/{id}
 * @summary Get single CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {integer} id.path.required
 * @return {CartProduct} 200 - CartProduct
 */
router.get('/:id', (req, res, next) =>
  CartProduct.findByPk(req.params.id)
    .then((cartProduct) => res.json(cartProduct))
    .catch(next)
);

/**
 * PATCH /api/cart-products/{id}
 * @summary Update single CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {integer} id.path.required
 * @param {CartProductCreationData} request.body.required
 * @return {CartProduct} 200 - Updated CartProduct
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const [count, [updated]] = await CartProduct.update(
      pick(req.body, ['qty']),
      { where: { id: req.params.id }, returning: true }
    );
    if (!updated) return res.status(404).json({ message: 'not found' });

    const updatedItem = await CartProduct.findByPk(updated.id, {
      include: { model: Product, as: 'product' },
    });

    res.json(updatedItem);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/cart-products/{id}
 * @summary Delete single CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const deletedCount = await CartProduct.destroy({
      where: { id: req.params.id },
    });
    if (!deletedCount) return res.status(404).json({ message: 'not found' });

    res.json({ id: req.params.id, success: true });
  } catch (err) {
    next(err);
  }
});
/**
 * DELETE /api/cart-products/{cartId}/clear
 * @summary Delete single CartProduct
 * @tags CartProducts
 * @security JWT
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id/clear', async (req, res, next) => {
  try {
    const deletedCount = await CartProduct.destroy({
      where: { cartId: req.params.id },
    });

    if (!deletedCount) {
      return res
        .status(404)
        .json({ message: 'Cart not found or already empty' });
    }

    // ✅ Response format ที่ Refine คาดหวัง
    res.json({
      data: {
        id: req.params.id,
        deletedCount,
        message: 'Cart cleared successfully',
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
