'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert estimates
    await queryInterface.bulkInsert('estimates', [
      {
        customer_id: 1,
        store_id: 1,
        employee_id: 1,
        estimate_date: new Date(),
        total_amount: 35000.00,
        discount_amount: 1500.00,
        final_amount: 33500.00,
        status: 'Pending',
        valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        customer_id: 2,
        store_id: 1,
        employee_id: 1,
        estimate_date: new Date(),
        total_amount: 85000.00,
        discount_amount: 3000.00,
        final_amount: 82000.00,
        status: 'Approved',
        valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert estimate items
    await queryInterface.bulkInsert('estimate_items', [
      {
        estimate_id: 1,
        product_id: 1,
        quantity: 2,
        unit_price: 17500.00,
        total_price: 35000.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        estimate_id: 2,
        product_id: 2,
        quantity: 1,
        unit_price: 85000.00,
        total_price: 85000.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('estimate_items', null, {});
    await queryInterface.bulkDelete('estimates', null, {});
  }
};