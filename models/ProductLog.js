module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} ProductLog
   * @property {number} id
   * @property {string} productId
   * @property {integer} qty
   * @property {number} costPrice
   * @property {string} actionType
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const ProductLog = sequelize.define(
    'ProductLog',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      qty: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      costPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      actionType: {
        type: DataTypes.STRING,
      },
    },
    {}
  );
  ProductLog.associate = function () {
    // associations can be defined here
  };

  return ProductLog;
};
