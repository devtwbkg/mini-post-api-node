module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('BlackLists', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      customerId: {
        type: Sequelize.STRING,
      },
      dealerId: {
        type: Sequelize.STRING,
      },
      name: {
        type: Sequelize.STRING,
      },
      remark: {
        type: Sequelize.TEXT,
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
    return queryInterface.dropTable('BlackLists');
  },
};
