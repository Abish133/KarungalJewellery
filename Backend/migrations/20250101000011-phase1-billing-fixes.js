'use strict';

/**
 * Phase 1 fixes for existing billing features:
 *  - sales can be cancelled (with reason) instead of being hard-deleted
 *  - GST split (CGST / SGST / IGST) and round-off are stored on the bill
 *  - HUID is copied onto every sale / estimate line
 *  - purchase lines can be linked to a product so a purchase adds stock
 *  - split ("Mixed") payments are stored per mode in bill_payments
 *  - estimates remember the sale they were converted into
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const money = { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 };

    // ---- sales ----
    await queryInterface.addColumn('sales', 'status', {
      type: Sequelize.ENUM('Active', 'Cancelled'),
      allowNull: false,
      defaultValue: 'Active',
    });
    await queryInterface.addColumn('sales', 'cancel_reason', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('sales', 'cancelled_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('sales', 'cancelled_by', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'employee_masters', key: 'employee_id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await queryInterface.addColumn('sales', 'is_interstate', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('sales', 'taxable_amount', money);
    await queryInterface.addColumn('sales', 'cgst_amount', money);
    await queryInterface.addColumn('sales', 'sgst_amount', money);
    await queryInterface.addColumn('sales', 'igst_amount', money);
    await queryInterface.addColumn('sales', 'round_off', money);
    await queryInterface.addColumn('sales', 'estimate_id', { type: Sequelize.INTEGER, allowNull: true });

    // ---- estimates ----
    await queryInterface.addColumn('estimates', 'converted_sale_id', { type: Sequelize.INTEGER, allowNull: true });
    await queryInterface.addColumn('estimates', 'round_off', money);
    await queryInterface.addColumn('estimates', 'cancel_reason', { type: Sequelize.TEXT, allowNull: true });

    // ---- HUID on bill lines ----
    await queryInterface.addColumn('sale_items', 'huid', { type: Sequelize.STRING(20), allowNull: true });
    await queryInterface.addColumn('estimate_items', 'huid', { type: Sequelize.STRING(20), allowNull: true });

    // ---- purchase line -> product (adds stock) ----
    await queryInterface.addColumn('purchase_items', 'product_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'products', key: 'product_id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    // ---- split payments ----
    await queryInterface.createTable('bill_payments', {
      payment_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      reference_type: { type: Sequelize.ENUM('Sale', 'Estimate'), allowNull: false },
      reference_id: { type: Sequelize.INTEGER, allowNull: false },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      payment_mode: {
        type: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'),
        allowNull: false,
      },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      reference_no: { type: Sequelize.STRING(100), allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      created_by: { type: Sequelize.INTEGER, allowNull: true },
    });
    await queryInterface.addIndex('bill_payments', ['reference_type', 'reference_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('bill_payments');
    await queryInterface.removeColumn('purchase_items', 'product_id');
    await queryInterface.removeColumn('estimate_items', 'huid');
    await queryInterface.removeColumn('sale_items', 'huid');
    for (const col of ['cancel_reason', 'round_off', 'converted_sale_id']) {
      await queryInterface.removeColumn('estimates', col);
    }
    for (const col of [
      'estimate_id', 'round_off', 'igst_amount', 'sgst_amount', 'cgst_amount', 'taxable_amount',
      'is_interstate', 'cancelled_by', 'cancelled_at', 'cancel_reason', 'status',
    ]) {
      await queryInterface.removeColumn('sales', col);
    }
  },
};
