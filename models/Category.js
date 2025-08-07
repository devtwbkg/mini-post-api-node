module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Category
   * @property {number} id
   * @property {string} name
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Category = sequelize.define(
    'Category',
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
  Category.associate = function () {
    // associations can be defined here
  };

  return Category;
};
