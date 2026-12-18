'use strict';

/**
 * Customer KYC / compliance fields (PAN for bills of Rs 2 lakh+, GSTIN for B2B bills,
 * birthday / anniversary for greetings) and loyalty points. Only the last 4 digits of
 * Aadhaar are kept.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const add = (col, def) => queryInterface.addColumn('customers', col, def);
    await add('pan_number', { type: Sequelize.STRING(10), allowNull: true });
    await add('aadhaar_last4', { type: Sequelize.STRING(4), allowNull: true });
    await add('gstin', { type: Sequelize.STRING(15), allowNull: true });
    await add('state', { type: Sequelize.STRING(50), allowNull: true });
    await add('date_of_birth', { type: Sequelize.DATEONLY, allowNull: true });
    await add('anniversary_date', { type: Sequelize.DATEONLY, allowNull: true });
    await add('loyalty_points', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
    await queryInterface.addColumn('stores', 'state', { type: Sequelize.STRING(50), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('stores', 'state');
    for (const col of ['loyalty_points', 'anniversary_date', 'date_of_birth', 'state', 'gstin', 'aadhaar_last4', 'pan_number']) {
      await queryInterface.removeColumn('customers', col);
    }
  },
};
