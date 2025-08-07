module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Unit
   * @property {number} id
   * @property {string} name
   * @property {integer} qty
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Unit = sequelize.define(
    'Unit',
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
      qty: {
        type: DataTypes.INTEGER,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {}
  );
  Unit.associate = function () {
    // associations can be defined here
  };

  return Unit;
};
