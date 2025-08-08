const Cart = require('./Cart');

module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} CartProduct
   * @property {number} id
   * @property {number} cartId
   * @property {number} productId
   * @property {integer} qty
   * @property {number} retailPrice
   * @property {number} costPrice
   * @property {number} discount
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const CartProduct = sequelize.define(
    'CartProduct',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      cartId: {
        type: DataTypes.INTEGER,
        references: {
          model: Cart, // 'Actors' would also work
          key: 'id',
        },
      },
      productId: {
        type: DataTypes.INTEGER,
      },
      qty: {
        type: DataTypes.INTEGER,
      },
      retailPrice: {
        type: DataTypes.FLOAT,
      },
      costPrice: {
        type: DataTypes.FLOAT,
      },
      discount: {
        type: DataTypes.FLOAT,
      },
    },
    {
      tableName: 'cart_products',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  CartProduct.associate = function (models) {
    // // associations can be defined here
    // CartProduct.hasOne(models.Product, {
    //   through: 'Product',
    //   as: 'product',
    //   foreignKey: {
    //     name: 'id',
    //     type: DataTypes.STRING,
    //     allowNull: false,
    //   },
    //   sourceKey: 'productId',
    // });
    CartProduct.belongsTo(models.Product, {
      through: 'CartProductProduct',
      as: 'product',
      foreignKey: 'productId', // replaces `productId`
      targetKey: 'id',
    });
  };

  return CartProduct;
};
