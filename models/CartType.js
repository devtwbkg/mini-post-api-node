module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} CartType
   * @property {number} id
   * @property {string} name
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const CartType = sequelize.define(
    'CartType',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      name: {
        type: DataTypes.STRING,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {}
  );
  CartType.associate = function () {
    // associations can be defined here
  };

  return CartType;
};
