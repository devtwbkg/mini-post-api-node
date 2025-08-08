module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Cart
   * @property {number} id
   * @property {string} cartStatus
   * @property {string} billCode
   * @property {string} errorMessage
   * @property {number} total
   * @property {number} vat
   * @property {number} discount
   * @property {integer} qty
   * @property {string} promoCode
   * @property {number} promoCodeAmount
   * @property {string} promoCodeMessage
   * @property {integer} redeemPoint
   * @property {number} redeemPointAmount
   * @property {string} customerId
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Cart = sequelize.define(
    'Cart',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      cartStatus: {
        type: DataTypes.STRING,
      },
      billCode: {
        type: DataTypes.STRING,
      },
      paymentMethod: {
        type: DataTypes.STRING,
      },
      total: {
        type: DataTypes.FLOAT,
      },
      vat: {
        type: DataTypes.FLOAT,
      },
      discount: {
        type: DataTypes.FLOAT,
      },
      qty: {
        type: DataTypes.INTEGER,
      },
      promoCode: {
        type: DataTypes.STRING,
      },
      promoCodeAmount: {
        type: DataTypes.FLOAT,
      },
      promoCodeMessage: {
        type: DataTypes.STRING,
      },
      redeemPoint: {
        type: DataTypes.INTEGER,
      },
      redeemPointAmount: {
        type: DataTypes.FLOAT,
      },
      change: {
        type: DataTypes.FLOAT,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'customers', // ชื่อตารางฐานข้อมูล (ตรงกับ migration)
          key: 'id',
        },
      },
    },
    {
      tableName: 'carts',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );

  Cart.associate = function (models) {
    // associations can be defined here
    Cart.belongsTo(models.CartProduct, {
      as: 'customer',
      through: 'Customer',
      foreignKey: 'customerId', // replaces `productId`
      sourceKey: 'id', // replaces `categoryId`
    });
    Cart.hasMany(models.CartProduct, {
      as: 'cartItems',
      foreignKey: 'cartId',
      sourceKey: 'id',
    });
  };

  return Cart;
};
