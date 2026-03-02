'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert sales data
    await queryInterface.bulkInsert('sales', [
      {
        invoice_id: 'Inv-0001',
        customer_id: 1,
        store_id: 1,
        employee_id: 1,
        sale_date: new Date(),
        total_amount: 30000.00,
        discount_amount: 1000.00,
        final_amount: 29000.00,
        payment_mode: 'Cash',
        is_credit: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        invoice_id: 'Inv-0002',
        customer_id: 2,
        store_id: 1,
        employee_id: 1,
        sale_date: new Date(),
        total_amount: 180000.00,
        discount_amount: 5000.00,
        final_amount: 175000.00,
        payment_mode: 'Card',
        is_credit: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        invoice_id: 'Inv-0003',
        customer_id: 1,
        store_id: 1,
        employee_id: 1,
        sale_date: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        total_amount: 45000.00,
        discount_amount: 2000.00,
        final_amount: 43000.00,
        payment_mode: 'UPI',
        is_credit: true,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        invoice_id: 'Inv-0004',
        customer_id: 2,
        store_id: 1,
        employee_id: 1,
        sale_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        total_amount: 7000.00,
        discount_amount: 500.00,
        final_amount: 6500.00,
        payment_mode: 'Cash',
        is_credit: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert sale items
    await queryInterface.bulkInsert('sale_items', [
      {
        sale_id: 1,
        product_id: 1,
        quantity: 2,
        unit_price: 15000.00,
        total_price: 30000.00,
        hsn_code: '71131900',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        sale_id: 2,
        product_id: 2,
        quantity: 1,
        unit_price: 180000.00,
        total_price: 180000.00,
        hsn_code: '71131900',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        sale_id: 3,
        product_id: 1,
        quantity: 3,
        unit_price: 15000.00,
        total_price: 45000.00,
        hsn_code: '71131900',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        sale_id: 4,
        product_id: 3,
        quantity: 1,
        unit_price: 7000.00,
        total_price: 7000.00,
        hsn_code: '71131900',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert credit ledger for credit sale
    await queryInterface.bulkInsert('credit_ledgers', [
      {
        store_id: 1,
        reference_type: 'Sale',
        reference_id: 3,
        customer_id: 1,
        due_amount: 43000.00,
        paid_amount: 20000.00,
        balance_amount: 23000.00,
        payment_date: new Date(),
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('credit_ledgers', null, {});
    await queryInterface.bulkDelete('sale_items', null, {});
    await queryInterface.bulkDelete('sales', null, {});
  }
};