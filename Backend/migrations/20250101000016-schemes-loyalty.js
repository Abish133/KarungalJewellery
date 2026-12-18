'use strict';

/** Gold savings schemes (monthly instalment plans) and the loyalty points ledger. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const fk = (model, key, nullable = false) => ({
      type: Sequelize.INTEGER,
      allowNull: nullable,
      references: { model, key },
      onUpdate: 'CASCADE',
      onDelete: nullable ? 'SET NULL' : 'CASCADE',
    });

    await queryInterface.createTable('savings_schemes', {
      scheme_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(100), allowNull: false },
      duration_months: { type: Sequelize.INTEGER, allowNull: false },
      installment_amount: { type: Sequelize.DECIMAL(12, 2), allowNull: true },
      bonus_type: { type: Sequelize.ENUM('Installments', 'Percent', 'None'), allowNull: false, defaultValue: 'Installments' },
      bonus_value: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 1 },
      accumulate_weight: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      terms: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });

    await queryInterface.createTable('scheme_members', {
      member_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      member_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      scheme_id: fk('savings_schemes', 'scheme_id'),
      customer_id: fk('customers', 'customer_id'),
      store_id: fk('stores', 'store_id'),
      start_date: { type: Sequelize.DATEONLY, allowNull: false },
      installment_amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      status: { type: Sequelize.ENUM('Active', 'Matured', 'Redeemed', 'Closed'), allowNull: false, defaultValue: 'Active' },
      redeemed_sale_id: { type: Sequelize.INTEGER, allowNull: true },
      redeemed_at: { type: Sequelize.DATE, allowNull: true },
      redeemed_value: { type: Sequelize.DECIMAL(12, 2), allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });

    await queryInterface.createTable('scheme_payments', {
      payment_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      receipt_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      member_id: fk('scheme_members', 'member_id'),
      paid_on: { type: Sequelize.DATE, allowNull: false },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      payment_mode: { type: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'), allowNull: false },
      reference_no: { type: Sequelize.STRING(100), allowNull: true },
      gold_rate: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      weight_credited: { type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
    });

    await queryInterface.createTable('loyalty_entries', {
      entry_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      customer_id: fk('customers', 'customer_id'),
      points: { type: Sequelize.INTEGER, allowNull: false },
      reason: { type: Sequelize.STRING(100), allowNull: false },
      reference_type: { type: Sequelize.STRING(20), allowNull: true },
      reference_id: { type: Sequelize.INTEGER, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
    });
    await queryInterface.addIndex('loyalty_entries', ['customer_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('loyalty_entries');
    await queryInterface.dropTable('scheme_payments');
    await queryInterface.dropTable('scheme_members');
    await queryInterface.dropTable('savings_schemes');
  },
};
