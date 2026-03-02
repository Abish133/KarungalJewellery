'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    await queryInterface.bulkInsert('rate_masters', [
      // Gold rates
      {
        rate_id: 1,
        category_id: 1,
        rate_per_gram: 6250.00,
        rate_date: twoDaysAgo.toISOString().split('T')[0],
        created_at: twoDaysAgo,
        updated_at: twoDaysAgo,
        created_by: 1,
        is_deleted: false
      },
      {
        rate_id: 2,
        category_id: 1,
        rate_per_gram: 6280.00,
        rate_date: yesterday.toISOString().split('T')[0],
        created_at: yesterday,
        updated_at: yesterday,
        created_by: 1,
        is_deleted: false
      },
      {
        rate_id: 3,
        category_id: 1,
        rate_per_gram: 6300.00,
        rate_date: today.toISOString().split('T')[0],
        created_at: today,
        updated_at: today,
        created_by: 1,
        is_deleted: false
      },
      // Silver rates
      {
        rate_id: 4,
        category_id: 2,
        rate_per_gram: 78.50,
        rate_date: twoDaysAgo.toISOString().split('T')[0],
        created_at: twoDaysAgo,
        updated_at: twoDaysAgo,
        created_by: 1,
        is_deleted: false
      },
      {
        rate_id: 5,
        category_id: 2,
        rate_per_gram: 79.00,
        rate_date: yesterday.toISOString().split('T')[0],
        created_at: yesterday,
        updated_at: yesterday,
        created_by: 1,
        is_deleted: false
      },
      {
        rate_id: 6,
        category_id: 2,
        rate_per_gram: 79.50,
        rate_date: today.toISOString().split('T')[0],
        created_at: today,
        updated_at: today,
        created_by: 1,
        is_deleted: false
      },
      // Diamond rates
      {
        rate_id: 7,
        category_id: 3,
        rate_per_gram: 35000.00,
        rate_date: today.toISOString().split('T')[0],
        created_at: today,
        updated_at: today,
        created_by: 1,
        is_deleted: false
      },
      // Platinum rates
      {
        rate_id: 8,
        category_id: 4,
        rate_per_gram: 3200.00,
        rate_date: today.toISOString().split('T')[0],
        created_at: today,
        updated_at: today,
        created_by: 1,
        is_deleted: false
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('rate_masters', null, {});
  }
};
