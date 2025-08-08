'use strict';
const { CartType } = require('../models');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */
    await CartType.findOrCreate({
      where: { name: 'INPROGRESS' },
      defaults: {
        name: 'INPROGRESS',
      },
    });

    await CartType.findOrCreate({
      where: { name: 'SUCCESS' },
      defaults: {
        name: 'SUCCESS',
      },
    });
    await CartType.findOrCreate({
      where: { name: 'REFUND' },
      defaults: {
        name: 'REFUND',
      },
    });
    await CartType.findOrCreate({
      where: { name: 'CANCEL' },
      defaults: {
        name: 'CANCEL',
      },
    });
    await CartType.findOrCreate({
      where: { name: 'HOLD' },
      defaults: {
        name: 'HOLD',
      },
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
    CartType.delete({
      where: { name: 'INPROGRESS' },
    });
    CartType.delete({
      where: { name: 'SUCCESS' },
    });
    CartType.delete({
      where: { name: 'REFUND' },
    });
    CartType.delete({
      where: { name: 'CANCEL' },
    });
    CartType.delete({
      where: { name: 'HOLD' },
    });
  }
};
