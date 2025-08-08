/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('black_lists', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      customer_id: {       // snake_case
        type: Sequelize.STRING,
      },
      dealer_id: {         // snake_case
        type: Sequelize.STRING,
      },
      name: {
        type: Sequelize.STRING,
      },
      remark: {
        type: Sequelize.TEXT,
      },
      created_at: {        // snake_case
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {        // snake_case
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('black_lists');
  },
};
