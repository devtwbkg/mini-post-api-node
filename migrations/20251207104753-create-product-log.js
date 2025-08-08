/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'product_logs',
      {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        product_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: {
            model: 'products', // ชื่อตาราง products ในฐานข้อมูล
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        qty: {
          type: Sequelize.INTEGER,
        },
        cost_price: {
          type: Sequelize.FLOAT,
        },
        action_type: {
          type: Sequelize.STRING,
        },
        created_at: {
          allowNull: false,
          type: Sequelize.DATE,
        },
        updated_at: {
          allowNull: false,
          type: Sequelize.DATE,
        },
      },
      {
        indexes: [
          {
            fields: ['product_id'],
            name: 'idx_product_logs_product_id',
          },
        ],
      }
    );
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('product_logs');
  },
};
