'use strict';

/**
 * Stock detail and old gold:
 *  - product_pieces: one row (and one barcode) per physical piece, with its own weight and HUID
 *  - product_stones: diamonds / gemstones set in a product, with certificate details
 *  - melt_batches: old gold sent for melting / refining and what came back
 *  - buybacks: jewellery the shop sold earlier, bought back from the customer
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const addMissing = async (table, col, def) => {
      const cols = await queryInterface.describeTable(table);
      if (!cols[col]) await queryInterface.addColumn(table, col, def);
    };
    const fk = (model, key, allowNull = true, onDelete = 'SET NULL') => ({
      type: Sequelize.INTEGER, allowNull, references: { model, key }, onUpdate: 'CASCADE', onDelete,
    });
    const grams = () => ({ type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
    const money = () => ({ type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });

    await queryInterface.createTable('product_pieces', {
      piece_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      tag_code: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      product_id: fk('products', 'product_id', false, 'CASCADE'),
      store_id: fk('stores', 'store_id'),
      gross_weight: grams(),
      stone_weight: grams(),
      net_weight: grams(),
      huid: { type: Sequelize.STRING(10), allowNull: true },
      status: { type: Sequelize.ENUM('In Stock', 'Sold', 'Removed'), allowNull: false, defaultValue: 'In Stock' },
      sale_id: { type: Sequelize.INTEGER, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
    await queryInterface.addIndex('product_pieces', ['product_id', 'status']);
    await addMissing('sale_items', 'piece_id', { type: Sequelize.INTEGER, allowNull: true });

    await queryInterface.createTable('product_stones', {
      stone_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      product_id: fk('products', 'product_id', false, 'CASCADE'),
      stone_type: { type: Sequelize.STRING(40), allowNull: false },
      shape: { type: Sequelize.STRING(30), allowNull: true },
      pieces: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      carat_weight: { type: Sequelize.DECIMAL(8, 3), allowNull: false, defaultValue: 0 },
      color: { type: Sequelize.STRING(20), allowNull: true },
      clarity: { type: Sequelize.STRING(20), allowNull: true },
      cut: { type: Sequelize.STRING(20), allowNull: true },
      certificate_lab: { type: Sequelize.STRING(30), allowNull: true },
      certificate_no: { type: Sequelize.STRING(60), allowNull: true },
      rate_per_carat: money(),
      value: money(),
      created_at: Sequelize.DATE,
    });

    await queryInterface.createTable('melt_batches', {
      batch_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      batch_number: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      store_id: fk('stores', 'store_id', false, 'RESTRICT'),
      refiner_name: { type: Sequelize.STRING(120), allowNull: true },
      karigar_id: fk('karigars', 'karigar_id'),
      status: { type: Sequelize.ENUM('Sent', 'Received'), allowNull: false, defaultValue: 'Sent' },
      sent_at: { type: Sequelize.DATE, allowNull: false },
      gross_weight: grams(),
      expected_fine_weight: grams(),
      received_at: { type: Sequelize.DATE, allowNull: true },
      received_fine_weight: grams(),
      received_purity: { type: Sequelize.DECIMAL(5, 2), allowNull: true },
      charges: money(),
      loss_weight: grams(),
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
    await addMissing('exchange_products', 'purity_percentage', { type: Sequelize.DECIMAL(5, 2), allowNull: true });
    await addMissing('exchange_products', 'source', { type: Sequelize.ENUM('Exchange', 'Buy-back', 'Purchase'), allowNull: false, defaultValue: 'Exchange' });
    await addMissing('exchange_products', 'melt_batch_id', fk('melt_batches', 'batch_id'));

    await queryInterface.createTable('buybacks', {
      buyback_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      buyback_number: { type: Sequelize.STRING(20), allowNull: false, unique: true },
      store_id: fk('stores', 'store_id', false, 'RESTRICT'),
      customer_id: fk('customers', 'customer_id', false, 'RESTRICT'),
      sale_id: { type: Sequelize.INTEGER, allowNull: true },
      sale_item_id: { type: Sequelize.INTEGER, allowNull: true },
      product_id: { type: Sequelize.INTEGER, allowNull: true },
      description: { type: Sequelize.STRING(255), allowNull: false },
      quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      gross_weight: grams(),
      purity_percentage: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      fine_weight: grams(),
      rate_per_gram: money(),
      deduction_percent: { type: Sequelize.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
      stone_value: money(),
      amount: money(),
      original_price: money(),
      payment_mode: { type: Sequelize.STRING(20), allowNull: false },
      payment_reference: { type: Sequelize.STRING(60), allowNull: true },
      disposition: { type: Sequelize.ENUM('Back to stock', 'Old gold'), allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('buybacks');
    await queryInterface.removeColumn('exchange_products', 'melt_batch_id');
    await queryInterface.removeColumn('exchange_products', 'source');
    await queryInterface.removeColumn('exchange_products', 'purity_percentage');
    await queryInterface.dropTable('melt_batches');
    await queryInterface.dropTable('product_stones');
    await queryInterface.removeColumn('sale_items', 'piece_id');
    await queryInterface.dropTable('product_pieces');
  },
};
