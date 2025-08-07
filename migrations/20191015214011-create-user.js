/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface
      .createTable('Users', {
        id: {
          type: Sequelize.STRING,
          defaultValue: Sequelize.literal('uuid_generate_v1()'),
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          Sequelize: Sequelize.STRING,
        },
        username: {
          type: Sequelize.STRING(50),
        },
        refreshToken: {
          type: Sequelize.STRING,
        },
        encryptionHash: {
          type: Sequelize.STRING,
        },
        encryptedPassword: {
          type: Sequelize.STRING,
        },
        resetPasswordToken: {
          type: Sequelize.STRING,
        },
        isActive: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        createdAt: {
          allowNull: false,
          type: Sequelize.DATE,
        },
        updatedAt: {
          allowNull: false,
          type: Sequelize.DATE,
        },
      })
      .then(() =>
        queryInterface.addIndex(
          'Users',
          [Sequelize.fn('lower', Sequelize.col('username'))],
          {
            unique: true,
          }
        )
      );
  },
  async down(queryInterface, Sequelize) {
    return queryInterface
      .removeIndex('Users', [Sequelize.fn('lower', Sequelize.col('username'))], {
        unique: true,
      })
      .then(() => queryInterface.dropTable('Users'));
  },
};
