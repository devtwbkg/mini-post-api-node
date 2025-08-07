module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Dealer
   * @property {number} id
   * @property {string} name
   * @property {string} contact
   * @property {string} phoneNumber
   * @property {string} address
   * @property {isActive} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Dealer = sequelize.define(
    'Dealer',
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
      contact: {
        type: DataTypes.STRING,
      },
      phoneNumber: {
        type: DataTypes.STRING(10),
      },
      address: {
        type: DataTypes.STRING,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
    },
    {}
  );
  Dealer.associate = function () {
    // associations can be defined here
  };

  return Dealer;
};
