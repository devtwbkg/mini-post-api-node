/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('dealers', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: {
        type: Sequelize.STRING,
      },
      contact: {
        type: Sequelize.STRING,
      },
      phone_number: {       // เปลี่ยนเป็น snake_case
        type: Sequelize.STRING(10),
      },
      address: {
        type: Sequelize.STRING,
      },
      is_active: {          // เปลี่ยนเป็น snake_case และแก้ typo efaultValue -> defaultValue
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {         // เปลี่ยนเป็น snake_case
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {         // เปลี่ยนเป็น snake_case
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  down: (queryInterface) => {
    return queryInterface.dropTable('dealers');
  },
};
