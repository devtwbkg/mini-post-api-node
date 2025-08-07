module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('Carts', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      billCode: {
        type: Sequelize.STRING,
      },
      cartStatus: {
        type: Sequelize.STRING,
      },
      paymentMethod: {
        type: Sequelize.STRING,
      },
      total: {
        type: Sequelize.FLOAT,
      },
      vat: {
        type: Sequelize.FLOAT,
      },
      discount: {
        type: Sequelize.FLOAT,
      },
      qty: {
        type: Sequelize.INTEGER,
      },
      promoCode: {
        type: Sequelize.STRING,
      },
      promoCodeAmount: {
        type: Sequelize.FLOAT,
      },
      promoCodeMessage: {
        type: Sequelize.STRING,
      },
      redeemPoint: {
        type: Sequelize.INTEGER,
      },
      redeemPointAmount: {
        type: Sequelize.FLOAT,
      },
      change: {
        type: Sequelize.FLOAT,
      },
      customerId: {
        type: Sequelize.INTEGER,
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
    return queryInterface.dropTable('Carts');
  },
};
