'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert products with all required fields
    await queryInterface.bulkInsert('products', [
      {
        product_name: 'Gold Ring',
        product_code: 'GR001',
        category_id: 1,
        subcategory_id: 1,
        weight: 5.5,
        fine_weight: 5.04,
        purity_percentage: 91.6,
        value_added: 500.0,
        stone_weight: 0,
        stone_charges: 0,
        quantity: 1,
        hsn_code: '71131900',
        overall_weight: 0,
        is_Seconds: false,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        product_name: 'Diamond Necklace',
        product_code: 'DN001',
        category_id: 2,
        subcategory_id: 3,
        weight: 15.2,
        fine_weight: 11.4,
        purity_percentage: 75.0,
        value_added: 2000.0,
        stone_weight: 0,
        stone_charges: 0,
        quantity: 1,
        hsn_code: '71131900',
        overall_weight: 0,
        is_Seconds: false,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        product_name: 'Silver Bracelet',
        product_code: 'SB001',
        category_id: 3,
        subcategory_id: 5,
        weight: 8.0,
        fine_weight: 7.4,
        purity_percentage: 92.5,
        value_added: 300.0,
        stone_weight: 0,
        stone_charges: 0,
        quantity: 1,
        hsn_code: '71131900',
        overall_weight: 0,
        is_Seconds: false,
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert inventory settings
    await queryInterface.bulkInsert('inventory_settings', [
      {
        store_id: 1,
        inventory_stock_type: 1, // LIFO
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);

    // Insert inventory
    await queryInterface.bulkInsert('inventories', [
      {
        store_id: 1,
        product_id: 1,
        available_quantity: 8,
        reserved_quantity: 0,
        overall_weight: 44.0, // 8 pieces * 5.5g each
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        store_id: 1,
        product_id: 2,
        available_quantity: 4,
        reserved_quantity: 0,
        overall_weight: 60.8, // 4 pieces * 15.2g each
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        store_id: 1,
        product_id: 3,
        available_quantity: 15,
        reserved_quantity: 0,
        overall_weight: 120.0, // 15 pieces * 8.0g each
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('inventories', null, {});
    await queryInterface.bulkDelete('inventory_settings', null, {});
    await queryInterface.bulkDelete('products', null, {});
  }
};