'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('credit_ledgers', {
      credit_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      reference_type: {
        type: Sequelize.ENUM('Sale', 'Purchase', 'Estimate'),
        allowNull: false
      },
      reference_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      customer_id: {
        type: Sequelize.INTEGER,
        references: { model: 'customers', key: 'customer_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      vendor_id: {
        type: Sequelize.INTEGER,
        references: { model: 'vendors', key: 'vendor_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      due_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      paid_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      balance_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      payment_date: Sequelize.DATE,
      payment_mode: Sequelize.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
      payment_reference: Sequelize.STRING(255),
      notes: Sequelize.TEXT,
      parent_credit_id: {
        type: Sequelize.INTEGER,
        references: { model: 'credit_ledgers', key: 'credit_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      }
    });

    await queryInterface.createTable('exchange_products', {
      exchange_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      sale_id: {
        type: Sequelize.INTEGER,
        references: { model: 'sales', key: 'sale_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      estimate_id: {
        type: Sequelize.INTEGER,
        references: { model: 'estimates', key: 'estimate_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'customers', key: 'customer_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      exchange_product_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      category_id: {
        type: Sequelize.INTEGER,
        references: { model: 'categories', key: 'category_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      subcategory_id: {
        type: Sequelize.INTEGER,
        references: { model: 'subcategories', key: 'subcategory_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      }
    });

    await queryInterface.createTable('rate_masters', {
      rate_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'category_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      rate_per_gram: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      rate_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });

    await queryInterface.createTable('inventories', {
      inventory_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'products', key: 'product_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      overall_weight: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false
      },
      available_quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      reserved_quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      last_updated: Sequelize.DATE,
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      }
    });

    await queryInterface.createTable('inventory_settings', {
      inventory_setting_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      inventory_stock_type: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_notify: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_login: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });

    await queryInterface.createTable('finance_transactions', {
      transaction_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      transaction_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      type: {
        type: Sequelize.ENUM('Income', 'Expense'),
        allowNull: false
      },
      description: Sequelize.TEXT,
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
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
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });

    await queryInterface.createTable('login_status', {
      login_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      login_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      login_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('login_status');
    await queryInterface.dropTable('finance_transactions');
    await queryInterface.dropTable('inventory_settings');
    await queryInterface.dropTable('inventories');
    await queryInterface.dropTable('rate_masters');
    await queryInterface.dropTable('exchange_products');
    await queryInterface.dropTable('credit_ledgers');
  }
};
