'use strict';

/** Stock transfers between stores, and an audit trail of every change made through the API. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const storeRef = (allowNull = false) => ({
      type: Sequelize.INTEGER,
      allowNull,
      references: { model: 'stores', key: 'store_id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.createTable('stock_transfers', {
      transfer_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      transfer_number: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      from_store_id: storeRef(),
      to_store_id: storeRef(),
      status: { type: Sequelize.ENUM('In Transit', 'Received', 'Cancelled'), allowNull: false, defaultValue: 'In Transit' },
      items: { type: Sequelize.TEXT('long'), allowNull: false },
      total_pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      total_weight: { type: Sequelize.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
      notes: { type: Sequelize.TEXT, allowNull: true },
      sent_at: { type: Sequelize.DATE, allowNull: false },
      received_at: { type: Sequelize.DATE, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      received_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });

    await queryInterface.createTable('audit_logs', {
      log_id: { type: Sequelize.BIGINT, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: true },
      user_name: { type: Sequelize.STRING(120), allowNull: true },
      method: { type: Sequelize.STRING(8), allowNull: false },
      path: { type: Sequelize.STRING(255), allowNull: false },
      entity: { type: Sequelize.STRING(60), allowNull: true },
      entity_id: { type: Sequelize.STRING(40), allowNull: true },
      action: { type: Sequelize.STRING(30), allowNull: true },
      status_code: { type: Sequelize.INTEGER, allowNull: true },
      ip: { type: Sequelize.STRING(64), allowNull: true },
      details: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('audit_logs', ['created_at']);
    await queryInterface.addIndex('audit_logs', ['entity', 'entity_id']);
    await queryInterface.addIndex('audit_logs', ['user_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('audit_logs');
    await queryInterface.dropTable('stock_transfers');
  },
};
