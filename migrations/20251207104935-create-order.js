/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'orders',
      {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        customer_id: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: {
            model: 'customers', // ชื่อตาราง customers
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        order_status: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        payment_method: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        shipping_method: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        redeem_point: {
          type: Sequelize.INTEGER,
          allowNull: true,
        },
        use_promo_code: {
          type: Sequelize.STRING,
          allowNull: true,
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
            fields: ['customer_id'],
            name: 'idx_orders_customer_id',
          },
          {
            fields: ['order_status'],
            name: 'idx_orders_order_status',
          },
          {
            fields: ['payment_method'],
            name: 'idx_orders_payment_method',
          },
        ],
      }
    );
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('orders');
  },
};
