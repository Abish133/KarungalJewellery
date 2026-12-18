'use strict';

/** Saved physical stock verification sessions (scan count vs. book stock). */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('stock_checks', {
      check_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      checked_at: { type: Sequelize.DATE, allowNull: false },
      expected_pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      counted_pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      short_pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      extra_pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      details: { type: Sequelize.TEXT('long'), allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('stock_checks');
  },
};
