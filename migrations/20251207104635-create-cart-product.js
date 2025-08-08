/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'cart_products',
      {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        cart_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: {
            model: 'carts', // ชื่อตารางที่ FK อ้างถึง (เป็น snake_case)
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        product_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: {
            model: 'products', // ชื่อตารางที่ FK อ้างถึง (เป็น snake_case)
            key: 'id',
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        qty: {
          type: Sequelize.INTEGER,
        },
        retail_price: {
          type: Sequelize.FLOAT,
        },
        cost_price: {
          type: Sequelize.FLOAT,
        },
        discount: {
          type: Sequelize.FLOAT,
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
            fields: ['cart_id'],
            name: 'idx_cart_products_cart_id',
          },
          {
            fields: ['product_id'],
            name: 'idx_cart_products_product_id',
          },
        ],
      }
    );
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('cart_products');
  },
};
