module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Images
   * @property {number} id
   * @property {string} name
   * @property {string} ownerId
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Images = sequelize.define(
    'Images',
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
      ownerId: {
        type: DataTypes.INTEGER,
      },
    },
    {}
  );
  Images.associate = function (models) {
  };

  return Images;
};
