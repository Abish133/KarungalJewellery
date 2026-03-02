'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('estimates', {
      estimate_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      estimate_number: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'customers', key: 'customer_id' },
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
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      estimate_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      validity_days: Sequelize.INTEGER,
      expiry_date: Sequelize.DATEONLY,
      payment_mode: {
        type: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
        allowNull: false
      },
      status: Sequelize.ENUM('Active', 'Converted', 'Expired', 'Cancelled'),
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      final_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      is_credit: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      notes: Sequelize.TEXT,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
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
      }
    });

    await queryInterface.createTable('estimate_items', {
      estimate_item_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      estimate_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'estimates', key: 'estimate_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      hsn_code: Sequelize.STRING(15),
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'products', key: 'product_id' },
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
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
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
      }
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('estimate_items');
    await queryInterface.dropTable('estimates');
  }
};
