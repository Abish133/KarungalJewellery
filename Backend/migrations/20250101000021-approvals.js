'use strict';

/**
 * Approval for big discounts and prices below today's rate:
 *  - approval_settings: limits per store (off until the owner turns them on)
 *  - approval_requests: a salesperson's request and the manager's decision
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = (await queryInterface.showAllTables()).map((x) => (typeof x === 'string' ? x : x.tableName));
    if (!tables.includes('approval_settings')) {
      await queryInterface.createTable('approval_settings', {
        setting_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        store_id: { type: Sequelize.INTEGER, allowNull: false, unique: true, references: { model: 'stores', key: 'store_id' }, onDelete: 'CASCADE' },
        enabled: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        max_discount_percent: { type: Sequelize.DECIMAL(6, 2), allowNull: false, defaultValue: 5 },
        max_rate_drop_percent: { type: Sequelize.DECIMAL(6, 2), allowNull: false, defaultValue: 2 },
        updated_by: { type: Sequelize.INTEGER, allowNull: true },
        updated_at: Sequelize.DATE,
      });
    }
    if (!tables.includes('approval_requests')) {
      await queryInterface.createTable('approval_requests', {
        request_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        store_id: { type: Sequelize.INTEGER, allowNull: false },
        kind: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'Sale' },
        customer_id: { type: Sequelize.INTEGER, allowNull: true },
        requested_by: { type: Sequelize.INTEGER, allowNull: true },
        discount_percent: { type: Sequelize.DECIMAL(6, 2), allowNull: false, defaultValue: 0 },
        discount_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
        rate_drop_percent: { type: Sequelize.DECIMAL(6, 2), allowNull: false, defaultValue: 0 },
        bill_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
        details: { type: Sequelize.TEXT, allowNull: true },
        reason: { type: Sequelize.STRING(500), allowNull: true },
        status: { type: Sequelize.ENUM('Pending', 'Approved', 'Rejected'), allowNull: false, defaultValue: 'Pending' },
        decided_by: { type: Sequelize.INTEGER, allowNull: true },
        decided_at: { type: Sequelize.DATE, allowNull: true },
        decision_note: { type: Sequelize.STRING(500), allowNull: true },
        created_at: Sequelize.DATE,
      });
      await queryInterface.addIndex('approval_requests', ['status', 'created_at']);
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable('approval_requests');
    await queryInterface.dropTable('approval_settings');
  },
};
