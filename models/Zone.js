module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Zone
   * @property {number} id
   * @property {string} name
   * @property {boolean} isActive
   * @property {string} location
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Zone = sequelize.define(
    'Zone',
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
      location: {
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
  Zone.associate = function () {
    // associations can be defined here
  };

  return Zone;
};
