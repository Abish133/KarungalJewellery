'use strict';

/**
 * Billing accuracy:
 *  - rates per purity (22K / 18K …); a rate with no purity is the pure-metal rate applied to fine weight
 *  - every bill line keeps what is needed to price it again: VA %, stone weight, discount, rate basis
 *  - purchase returns with debit notes
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Some of these columns already exist on older databases: add only what is missing.
    const addMissing = async (table, col, def) => {
      const cols = await queryInterface.describeTable(table);
      if (!cols[col]) await queryInterface.addColumn(table, col, def);
    };
    await addMissing('rate_masters', 'purity_percentage', { type: Sequelize.DECIMAL(5, 2), allowNull: true });

    const lineCols = (table, extra = {}) => ({
      value_added: { type: Sequelize.DECIMAL(6, 2), allowNull: true },
      discount_amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      rate_basis: { type: Sequelize.ENUM('fine', 'purity'), allowNull: false, defaultValue: 'fine' },
      ...extra,
    });
    for (const [col, def] of Object.entries(lineCols('sale_items'))) {
      await addMissing('sale_items', col, def);
    }
    for (const [col, def] of Object.entries(lineCols('estimate_items', {
      stone_weight: { type: Sequelize.DECIMAL(10, 3), allowNull: true },
      net_weight: { type: Sequelize.DECIMAL(10, 3), allowNull: true },
    }))) {
      await addMissing('estimate_items', col, def);
    }

    await queryInterface.createTable('purchase_returns', {
      return_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      debit_note_number: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      purchase_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'purchases', key: 'purchase_id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      vendor_id: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'vendors', key: 'vendor_id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
      store_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'stores', key: 'store_id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      return_date: { type: Sequelize.DATE, allowNull: false },
      reason: { type: Sequelize.STRING(255), allowNull: true },
      taxable_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      gst_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      adjusted_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      refund_due: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
    });
    await queryInterface.createTable('purchase_return_items', {
      return_item_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      return_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'purchase_returns', key: 'return_id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      purchase_item_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'purchase_items', key: 'purchase_item_id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
      product_id: { type: Sequelize.INTEGER, allowNull: true },
      description: { type: Sequelize.STRING(255), allowNull: true },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      weight: { type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
      taxable_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      gst_amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
      amount: { type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('purchase_return_items');
    await queryInterface.dropTable('purchase_returns');
    for (const c of ['value_added', 'discount_amount', 'rate_basis', 'stone_weight', 'net_weight']) {
      await queryInterface.removeColumn('estimate_items', c).catch(() => {});
    }
    for (const c of ['discount_amount', 'rate_basis']) await queryInterface.removeColumn('sale_items', c);
    await queryInterface.removeColumn('rate_masters', 'purity_percentage');
  },
};
