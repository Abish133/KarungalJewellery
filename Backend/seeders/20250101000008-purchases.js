'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert purchases
    await queryInterface.bulkInsert('purchases', [
      {
        vendor_id: 1,
        store_id: 1,
        employee_id: 1,
        purchase_date: new Date(),
        total_amount: 250000.00,
        payment_mode: 'Bank Transfer',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        vendor_id: 2,
        store_id: 1,
        employee_id: 1,
        purchase_date: new Date(),
        total_amount: 750000.00,
        payment_mode: 'Cash',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        vendor_id: 3,
        store_id: 1,
        employee_id: 1,
        purchase_date: new Date(),
        total_amount: 75000.00,
        payment_mode: 'UPI',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert purchase items
    await queryInterface.bulkInsert('purchase_items', [
      {
        purchase_id: 1,
        product_id: 1,
        quantity: 10,
        unit_price: 25000.00,
        total_price: 250000.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        purchase_id: 2,
        product_id: 2,
        quantity: 5,
        unit_price: 150000.00,
        total_price: 750000.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        purchase_id: 3,
        product_id: 3,
        quantity: 15,
        unit_price: 5000.00,
        total_price: 75000.00,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('purchase_items', null, {});
    await queryInterface.bulkDelete('purchases', null, {});
  }
};