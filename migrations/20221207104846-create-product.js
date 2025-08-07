module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('Products', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      code: {
        type: Sequelize.STRING,
      },
      name: {
        type: Sequelize.STRING,
      },
      description: {
        type: Sequelize.STRING,
      },
      qty: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      costPrice: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      retailPrice: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      wholesalePrice: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      imageId: {
        type: Sequelize.STRING,
      },
      categoryId: {
        type: Sequelize.STRING,
      },
      zoneId: {
        type: Sequelize.STRING,
      },
      unitId: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      expiredDate: {
        type: Sequelize.DATE,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        efaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('Products');
  },
};
