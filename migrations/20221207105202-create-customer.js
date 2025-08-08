/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('customers', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: {
        type: Sequelize.STRING,
      },
      customer_code: {
        type: Sequelize.STRING,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // สร้าง index ที่ customer_code
    await queryInterface.addIndex('customers', ['customer_code'], {
      name: 'idx_customers_customer_code',
    }); 
  },

  down: async (queryInterface) => {
    await queryInterface.removeIndex('customers', 'idx_customers_customer_code');
    await queryInterface.removeIndex('customers', 'idx_customers_id');
    await queryInterface.dropTable('customers');
  },
};
