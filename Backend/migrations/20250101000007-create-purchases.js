'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('purchases', {
      purchase_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      vendor_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'vendors', key: 'vendor_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      purchase_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      discount_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
      },
      final_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      payment_mode: {
        type: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
        allowNull: false
      },
      is_credit: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      deleted_at: Sequelize.DATE
    });

    await queryInterface.createTable('purchase_items', {
      purchase_item_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      purchase_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'purchases', key: 'purchase_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'category_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      subcategory_id: {
        type: Sequelize.INTEGER,
        references: { model: 'subcategories', key: 'subcategory_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      item_description: Sequelize.STRING(255),
      weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      purity_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false
      },
      fine_weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      rate_per_gram: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      making_charges: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      stone_charges: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      wastage_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0
      },
      wastage_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      gst_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0
      },
      gst_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      item_price: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      hsn_code: Sequelize.STRING(10),
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      created_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      deleted_at: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('purchase_items');
    await queryInterface.dropTable('purchases');
  }
};
