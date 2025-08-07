module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Order
   * @property {number} id
   * @property {string} customerId
   * @property {string} orderStatus
   * @property {string} paymentMethod
   * @property {string} shippingMethod
   * @property {integer} redeemPoint
   * @property {string} usePromoCode
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Order = sequelize.define(
    'Order',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      customerId: {
        type: DataTypes.INTEGER,
      },
      orderStatus: {
        type: DataTypes.STRING,
      },
      paymentMethod: {
        type: DataTypes.STRING,
      },
      shippingMethod: {
        type: DataTypes.STRING,
      },
      redeemPoint: {
        type: DataTypes.INTEGER,
      },
      usePromoCode: {
        type: DataTypes.STRING,
      },
    },
    {}
  );
  Order.associate = function () {
    // associations can be defined here
  };

  return Order;
};
