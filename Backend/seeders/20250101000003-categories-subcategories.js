'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('categories', [
      {
        category_id: 1,
        category_name: 'Gold',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        category_id: 2,
        category_name: 'Silver',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        category_id: 3,
        category_name: 'Diamond',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        category_id: 4,
        category_name: 'Platinum',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      }
    ]);

    await queryInterface.bulkInsert('subcategories', [
      // Gold subcategories
      {
        subcategory_id: 1,
        subcategory_name: 'Gold Necklace',
        value_added: 15.500,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 2,
        subcategory_name: 'Gold Ring',
        value_added: 12.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 3,
        subcategory_name: 'Gold Earring',
        value_added: 10.500,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 4,
        subcategory_name: 'Gold Bracelet',
        value_added: 13.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 5,
        subcategory_name: 'Gold Chain',
        value_added: 8.500,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 6,
        subcategory_name: 'Gold Bangle',
        value_added: 11.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      // Silver subcategories
      {
        subcategory_id: 7,
        subcategory_name: 'Silver Anklet',
        value_added: 18.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 8,
        subcategory_name: 'Silver Chain',
        value_added: 12.500,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 9,
        subcategory_name: 'Silver Ring',
        value_added: 15.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      // Diamond subcategories
      {
        subcategory_id: 10,
        subcategory_name: 'Diamond Ring',
        value_added: 25.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 11,
        subcategory_name: 'Diamond Necklace',
        value_added: 30.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 12,
        subcategory_name: 'Diamond Earring',
        value_added: 22.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      // Platinum subcategories
      {
        subcategory_id: 13,
        subcategory_name: 'Platinum Ring',
        value_added: 20.000,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        subcategory_id: 14,
        subcategory_name: 'Platinum Chain',
        value_added: 18.500,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('subcategories', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  }
};
