/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('products', {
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
      cost_price: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      retail_price: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      wholesale_price: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      category_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'categories',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      zone_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'zones',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      unit_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'units',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // เพราะ allowNull: false เลยไม่ตั้งเป็น SET NULL
      },
      expired_date: {
        type: Sequelize.DATE,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      can_expire: {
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

    // สร้าง index ให้กับ code และ name
    await queryInterface.addIndex('products', ['code']);
    await queryInterface.addIndex('products', ['name']);
  },

  down: async (queryInterface) => {
    await queryInterface.removeIndex('products', ['code']);
    await queryInterface.removeIndex('products', ['name']);
    await queryInterface.dropTable('products');
  },
};
