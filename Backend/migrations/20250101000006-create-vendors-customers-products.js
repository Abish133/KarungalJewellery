'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendors', {
      vendor_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      email: Sequelize.STRING(100),
      address: Sequelize.TEXT,
      purity_percentage: Sequelize.DECIMAL(5, 2),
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

    await queryInterface.createTable('customers', {
      customer_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      email: Sequelize.STRING(100),
      address: Sequelize.TEXT,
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

    await queryInterface.createTable('products', {
      product_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      product_code: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      hsn_code: {
        type: Sequelize.STRING(100),
        unique: true
      },
      huid: {
        type: Sequelize.STRING(100),
        unique: true
      },
      product_name: Sequelize.STRING(100),
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'category_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      subcategory_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'subcategories', key: 'subcategory_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      weight: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false
      },
      overall_weight: Sequelize.DECIMAL(10, 3),
      purity_percentage: {
        type: Sequelize.DECIMAL(5, 3),
        allowNull: false
      },
      fine_weight: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false
      },
      value_added: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false
      },
      stone_weight: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false,
        defaultValue: 0
      },
      stone_charges: {
        type: Sequelize.DECIMAL(10, 3),
        allowNull: false,
        defaultValue: 0
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      product_images: Sequelize.TEXT({ length: 'long' }),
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
      is_Seconds: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('products');
    await queryInterface.dropTable('customers');
    await queryInterface.dropTable('vendors');
  }
};
