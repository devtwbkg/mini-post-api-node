module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('carts', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      bill_code: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      cart_status: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      payment_method: {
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
      promo_code: {
        type: Sequelize.STRING,
      },
      promo_code_amount: {
        type: Sequelize.FLOAT,
      },
      promo_code_message: {
        type: Sequelize.STRING,
      },
      redeem_point: {
        type: Sequelize.INTEGER,
      },
      redeem_point_amount: {
        type: Sequelize.FLOAT,
      },
      change: {
        type: Sequelize.FLOAT,
      },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'customers',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // สร้าง index ที่ bill_code
    await queryInterface.addIndex('carts', ['bill_code'], {
      name: 'idx_carts_bill_code',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // ลบ index ก่อนลบตาราง
    await queryInterface.removeIndex('carts', 'idx_carts_bill_code');
    await queryInterface.dropTable('carts');
  },
};
