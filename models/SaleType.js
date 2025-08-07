module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} SaleType
   * @property {number} id
   * @property {string} name
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const SaleType = sequelize.define(
    'SaleType',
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
  SaleType.associate = function () {
    // associations can be defined here
  };

  return SaleType;
};
