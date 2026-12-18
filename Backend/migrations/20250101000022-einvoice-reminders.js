'use strict';

/**
 * - sales: IRN details from the GST e-invoice portal (entered after upload)
 * - reminder_logs: each reminder sent (or waiting to be sent) to a customer, so none goes twice
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const cols = await queryInterface.describeTable('sales');
    const add = async (col, def) => { if (!cols[col]) await queryInterface.addColumn('sales', col, def); };
    await add('irn', { type: Sequelize.STRING(64), allowNull: true });
    await add('irn_ack_no', { type: Sequelize.STRING(30), allowNull: true });
    await add('irn_ack_date', { type: Sequelize.DATE, allowNull: true });
    await add('irn_signed_qr', { type: Sequelize.TEXT, allowNull: true });

    const tables = (await queryInterface.showAllTables()).map((x) => (typeof x === 'string' ? x : x.tableName));
    if (!tables.includes('reminder_logs')) {
      await queryInterface.createTable('reminder_logs', {
        log_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        customer_id: { type: Sequelize.INTEGER, allowNull: true },
        kind: { type: Sequelize.STRING(30), allowNull: false },
        ref_type: { type: Sequelize.STRING(30), allowNull: false },
        ref_id: { type: Sequelize.INTEGER, allowNull: false },
        period_key: { type: Sequelize.STRING(20), allowNull: false },
        phone: { type: Sequelize.STRING(20), allowNull: true },
        message: { type: Sequelize.TEXT, allowNull: false },
        channel: { type: Sequelize.STRING(20), allowNull: true },
        status: { type: Sequelize.ENUM('Pending', 'Sent', 'Failed', 'Skipped'), allowNull: false, defaultValue: 'Pending' },
        error: { type: Sequelize.STRING(500), allowNull: true },
        sent_at: { type: Sequelize.DATE, allowNull: true },
        created_at: Sequelize.DATE,
      });
      await queryInterface.addIndex('reminder_logs', ['kind', 'ref_type', 'ref_id', 'period_key'], { unique: true, name: 'reminder_once' });
      await queryInterface.addIndex('reminder_logs', ['status', 'created_at']);
    }
  },
  async down(queryInterface) {
    await queryInterface.dropTable('reminder_logs');
    for (const c of ['irn', 'irn_ack_no', 'irn_ack_date', 'irn_signed_qr']) await queryInterface.removeColumn('sales', c);
  },
};
