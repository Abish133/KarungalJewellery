'use strict';

/** Sales returns (credit notes) and customer advance receipts. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const fk = (model, key, onDelete = 'SET NULL') => ({
      type: Sequelize.INTEGER,
      allowNull: onDelete !== 'SET NULL' ? false : true,
      references: { model, key },
      onUpdate: 'CASCADE',
      onDelete,
    });
    const money = { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 };
    const modes = Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Credit Note');

    await queryInterface.createTable('sale_returns', {
      return_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      credit_note_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      sale_id: fk('sales', 'sale_id', 'CASCADE'),
      store_id: fk('stores', 'store_id', 'CASCADE'),
      customer_id: fk('customers', 'customer_id', 'CASCADE'),
      return_date: { type: Sequelize.DATE, allowNull: false },
      reason: { type: Sequelize.TEXT, allowNull: true },
      taxable_amount: money,
      gst_amount: money,
      total_amount: money,
      refund_mode: { type: modes, allowNull: false, defaultValue: 'Cash' },
      refund_reference: { type: Sequelize.STRING(100), allowNull: true },
      created_by: fk('employee_masters', 'employee_id'),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });

    await queryInterface.createTable('sale_return_items', {
      return_item_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      return_id: fk('sale_returns', 'return_id', 'CASCADE'),
      sale_item_id: { type: Sequelize.INTEGER, allowNull: false },
      product_id: { type: Sequelize.INTEGER, allowNull: false },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      weight: { type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
      gst_amount: money,
      amount: money,
      created_at: Sequelize.DATE,
    });

    await queryInterface.createTable('advance_receipts', {
      receipt_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      receipt_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      store_id: fk('stores', 'store_id', 'CASCADE'),
      customer_id: fk('customers', 'customer_id', 'CASCADE'),
      receipt_date: { type: Sequelize.DATE, allowNull: false },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      payment_mode: { type: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'), allowNull: false },
      reference_no: { type: Sequelize.STRING(100), allowNull: true },
      category_id: fk('categories', 'category_id'),
      booked_rate: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      purpose: { type: Sequelize.STRING(200), allowNull: true },
      status: { type: Sequelize.ENUM('Open', 'Adjusted', 'Refunded'), allowNull: false, defaultValue: 'Open' },
      adjusted_sale_id: { type: Sequelize.INTEGER, allowNull: true },
      closed_at: { type: Sequelize.DATE, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: fk('employee_masters', 'employee_id'),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('advance_receipts');
    await queryInterface.dropTable('sale_return_items');
    await queryInterface.dropTable('sale_returns');
  },
};
