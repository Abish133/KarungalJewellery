'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert exchange products
    await queryInterface.bulkInsert('exchange_products', [
      {
        sale_id: 1,
        store_id: 1,
        customer_id: 1,
        category_id: 1,
        product_name: 'Old Gold Ring',
        weight: 4.2,
        purity_percentage: 85.0,
        fine_weight: 3.57,
        rate_per_gram: 5200.00,
        total_value: 18564.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        sale_id: 2,
        store_id: 1,
        customer_id: 2,
        category_id: 3,
        product_name: 'Old Silver Chain',
        weight: 12.5,
        purity_percentage: 90.0,
        fine_weight: 11.25,
        rate_per_gram: 80.00,
        total_value: 900.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert finance transactions
    await queryInterface.bulkInsert('finance_transactions', [
      {
        store_id: 1,
        transaction_type: 'Income',
        category: 'Sales',
        amount: 29000.00,
        description: 'Sale Invoice Inv-0001',
        transaction_date: new Date(),
        reference_type: 'Sale',
        reference_id: 1,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        store_id: 1,
        transaction_type: 'Expense',
        category: 'Purchase',
        amount: 250000.00,
        description: 'Purchase from Gold Suppliers Ltd',
        transaction_date: new Date(),
        reference_type: 'Purchase',
        reference_id: 1,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        store_id: 1,
        transaction_type: 'Income',
        category: 'Sales',
        amount: 175000.00,
        description: 'Sale Invoice Inv-0002',
        transaction_date: new Date(),
        reference_type: 'Sale',
        reference_id: 2,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('finance_transactions', null, {});
    await queryInterface.bulkDelete('exchange_products', null, {});
  }
};