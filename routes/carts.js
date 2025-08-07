const router = require('express').Router();
const passport = require('passport');
const { pick } = require('lodash');
const { Op } = require('sequelize');
const {
  DEFAULT_PER_PAGE_COUNT,
  CART_INPROGRESS,
  JWT_BEARER,
  CART_SUCCESS,
  CART_CANCEL,
  CART_HOLD,
} = require('../config/constants');
const { Cart, CartProduct, Product } = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');

router.all('*', passport.authenticate(JWT_BEARER));

/**
 * ฟังก์ชันช่วยคำนวณยอดรวมตะกร้า
 */
async function recalcCartTotal(cartId) {
  const cart = await Cart.findByPk(cartId, {
    include: [
      {
        model: CartProduct,
        as: 'cartItems',
        include: { model: Product, as: 'product' },
      },
    ],
  });

  if (!cart) return null;

  const itemsTotal = cart.cartItems.reduce((sum, item) => {
    return sum + (item.product?.retailPrice || 0) * item.qty;
  }, 0);

  cart.total = Math.max(itemsTotal - (cart.discount || 0), 0);
  await cart.save();
  return cart;
}


async function generateBillCode(prefix = 'INV') {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD

  // นับจำนวนบิลวันนี้
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  const countToday = await Cart.count({
    where: {
      createdAt: {
        [Op.between]: [startOfDay, endOfDay],
      },
    },
  });

  const runningNumber = String(countToday + 1).padStart(4, '0'); // 0001, 0002

  return `${prefix}-${datePart}-${runningNumber}`;
} 

/**
 * GET /api/carts
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);

  Cart.findAndCountAll({
    offset,
    limit,
    include: [
      {
        model: CartProduct,
        as: 'cartItems',
        include: { model: Product, as: 'product' },
      },
    ],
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
 * GET /api/carts/my-cart
 */
router.get('/my-cart', async (req, res, next) => {
  Cart.findOne({
    where: {
      [Op.and]: [{ customerId: req.user.id }, { cartStatus: CART_INPROGRESS }],
    },
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: CartProduct,
        as: 'cartItems',
        include: { model: Product, as: 'product' },
      },
    ],
  })
    .then((cart) => res.json(cart))
    .catch(next);
});

/**
 * POST /api/carts/init
 */
router.post('/init', async (req, res, next) => {
  try { 
    let cart = await Cart.findOne({
      where: {
        cartStatus: CART_INPROGRESS,
        customerId: req.body.customerId
      },
      order: [['id', 'DESC']],
    });

    if (!cart) {
     const billCode = await generateBillCode('INV');
      cart = await Cart.create({
        cartStatus: CART_INPROGRESS,
        customerId: req.body.customerId,
        billCode
      });
    }

    return res.json(cart);
  } catch (error) {
    console.log("error ", error)
    next(error);
  }
});

/**
 * PATCH /api/carts/:id/checkout
 */
router.patch('/:id/checkout', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amountPaid, change, paymentMethod } = req.body;

    const cart = await Cart.findByPk(id);
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    if (cart.cartStatus !== CART_INPROGRESS) {
      return res.status(400).json({ message: `Cannot checkout cart with status: ${cart.cartStatus}` });
    }

    // คำนวณ total ใหม่ก่อน checkout
    await recalcCartTotal(id);
    await cart.reload();

    if (amountPaid < cart.total) {
      return res.status(400).json({ message: 'ยอดชำระน้อยกว่ายอดรวม' });
    }

    cart.cartStatus = CART_SUCCESS;
    cart.amountPaid = amountPaid;
    cart.change = change;
    cart.paymentMethod = paymentMethod || [];
    await cart.save();

    res.json(cart);
  } catch (error) {
    next(error);
  }
});


/**
 * GET /api/carts/:id
 */
router.get('/:id', (req, res, next) =>
  Cart.findOne({
    where: { id: req.params.id },
    include: [
      {
        model: CartProduct,
        as: 'cartItems',
        include: { model: Product, as: 'product' },
      },
    ],
  })
    .then((cart) => res.json(cart))
    .catch(next)
);

/**
 * PATCH /api/carts/:id/cancel
 */
router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const { id } = req.params;
    const cart = await Cart.findByPk(id);
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    if (![CART_INPROGRESS, CART_HOLD].includes(cart.cartStatus)) {
      return res.status(400).json({ message: `Cannot cancel cart with status: ${cart.cartStatus}` });
    }

    cart.cartStatus = CART_CANCEL;
    await cart.save();
    res.json(cart);
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/carts/:id/discount
 */
router.patch('/:id/discount', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { discount } = req.body;

    const cart = await Cart.findByPk(id);
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    if (cart.cartStatus !== CART_INPROGRESS) {
      return res.status(400).json({ message: `Cannot discount cart with status: ${cart.cartStatus}` });
    }

    cart.discount = discount;
    await cart.save();

    await recalcCartTotal(id);
    await cart.reload();

    res.json(cart);
  } catch (error) {
    next(error);
  }
});
// routes/carts.js
/**
 * แนวคิด:

ตรวจสอบว่า Cart เดิมมีอยู่ และมีสถานะ SUCCESS (จ่ายเงินแล้ว)

ตรวจสอบว่ารายการคืนสินค้า ไม่เกินจำนวนที่ซื้อไป

บันทึกรายการคืนสินค้า (เพื่อทำประวัติการคืนสินค้า)

อัปเดต Stock ของสินค้า (+เพิ่มจำนวนกลับ)
 * PATCH /api/carts/:id/refund
 * @summary Refund items from a completed cart
 * @tags Carts
 * @security JWT
 * @param {integer} id.path.required - Cart ID
 * @param {object} request.body.required - Refund data
 * @example request - Refund example
 * {
 *   "items": [
 *     { "cartProductId": 10, "qty": 1 },
 *     { "cartProductId": 12, "qty": 2 }
 *   ]
 * }
 * @return {Cart} 200 - Updated Cart
 */
router.patch('/:id/refund', async (req, res, next) => {
  const { id } = req.params;
  const { items } = req.body;

  try {
    const cart = await Cart.findByPk(id, {
      include: [
        {
          model: CartProduct,
          as: 'cartItems',
          include: { model: Product, as: 'product' },
        },
      ],
    });

    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    if (cart.cartStatus !== CART_SUCCESS) {
      return res.status(400).json({ message: 'Only SUCCESS carts can be refunded' });
    }

    // ตรวจสอบจำนวนสินค้าที่คืนได้
    for (let refundItem of items) {
      const cartItem = cart.cartItems.find(ci => ci.id === refundItem.cartProductId);
      if (!cartItem) {
        return res.status(400).json({ message: `CartProduct ${refundItem.cartProductId} not found` });
      }
      if (refundItem.qty > cartItem.qty) {
        return res.status(400).json({ message: `Refund qty exceeds purchased qty for ${cartItem.product.name}` });
      }
    }

    // คืนสินค้า
    for (let refundItem of items) {
      const cartItem = cart.cartItems.find(ci => ci.id === refundItem.cartProductId);

      // อัปเดต stock ของสินค้า
      await cartItem.product.increment('stock', { by: refundItem.qty });

      // บันทึกจำนวนที่คืน (optional: สร้าง table RefundHistory แยก)
      cartItem.refundedQty = (cartItem.refundedQty || 0) + refundItem.qty;
      await cartItem.save();
    }

    res.json({ message: 'Refund successful', cart });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/carts/:id
 */
router.patch('/:id', (req, res, next) =>
  Cart.update(
    pick(req.body, [
      'cartStatus',
      'errorMessage',
      'total',
      'vat',
      'discount',
      'qty',
      'promoCode',
      'promoCodeAmount',
      'promoCodeMessage',
      'redeemPoint',
      'redeemPointAmount',
      'customerId',
    ]),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [cart]]) => res.json(cart))
    .catch(next)
);

/**
 * DELETE /api/carts/:id
 */
router.delete('/:id', (req, res, next) =>
  Cart.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
