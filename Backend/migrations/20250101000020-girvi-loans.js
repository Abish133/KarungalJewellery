'use strict';

/**
 * Girvi (gold loans against pledged jewellery):
 *  - girvi_loans: one loan, its terms and running balance
 *  - girvi_items: the pledged pieces, weighed and tested
 *  - girvi_payments: money paid out (loan, top-up) and received (interest, principal, auction)
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const fk = (model, key, allowNull = true, onDelete = 'SET NULL') => ({
      type: Sequelize.INTEGER, allowNull, references: { model, key }, onUpdate: 'CASCADE', onDelete,
    });
    const grams = () => ({ type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
    const money = () => ({ type: Sequelize.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
    const tables = await queryInterface.showAllTables();
    const has = (t) => tables.map((x) => (typeof x === 'string' ? x : x.tableName)).includes(t);

    if (!has('girvi_loans')) {
      await queryInterface.createTable('girvi_loans', {
        loan_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        loan_number: { type: Sequelize.STRING(20), allowNull: false, unique: true },
        store_id: fk('stores', 'store_id', false, 'RESTRICT'),
        customer_id: fk('customers', 'customer_id', false, 'RESTRICT'),
        loan_date: { type: Sequelize.DATEONLY, allowNull: false },
        due_date: { type: Sequelize.DATEONLY, allowNull: false },
        principal: money(),                 // amount first lent
        principal_outstanding: money(),     // still owed
        interest_rate: { type: Sequelize.DECIMAL(6, 3), allowNull: false },  // % per month
        min_months: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
        interest_from: { type: Sequelize.DATEONLY, allowNull: false },  // interest counted from here
        interest_carry: money(),            // interest due but not yet paid, up to interest_from
        interest_paid: money(),
        gold_rate: money(),                 // pure rate per gram used to value the pledge
        appraised_value: money(),
        gross_weight: grams(),
        net_weight: grams(),
        fine_weight: grams(),
        status: { type: Sequelize.ENUM('Active', 'Closed', 'Auctioned'), allowNull: false, defaultValue: 'Active' },
        closed_at: { type: Sequelize.DATE, allowNull: true },
        auction_amount: money(),
        notes: { type: Sequelize.TEXT, allowNull: true },
        created_by: { type: Sequelize.INTEGER, allowNull: true },
        created_at: Sequelize.DATE,
        updated_at: Sequelize.DATE,
      });
      await queryInterface.addIndex('girvi_loans', ['status', 'due_date']);
    }

    if (!has('girvi_items')) {
      await queryInterface.createTable('girvi_items', {
        item_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        loan_id: fk('girvi_loans', 'loan_id', false, 'CASCADE'),
        description: { type: Sequelize.STRING(255), allowNull: false },
        category_id: fk('categories', 'category_id'),
        quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
        gross_weight: grams(),
        stone_weight: grams(),
        net_weight: grams(),
        purity_percentage: { type: Sequelize.DECIMAL(6, 3), allowNull: false, defaultValue: 0 },
        fine_weight: grams(),
        value: money(),
        huid: { type: Sequelize.STRING(10), allowNull: true },
      });
    }

    if (!has('girvi_payments')) {
      await queryInterface.createTable('girvi_payments', {
        payment_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        loan_id: fk('girvi_loans', 'loan_id', false, 'CASCADE'),
        store_id: fk('stores', 'store_id'),
        payment_date: { type: Sequelize.DATE, allowNull: false },
        // Loan / Top-up: money paid to the customer. Payment / Closure / Auction: money received.
        type: { type: Sequelize.ENUM('Loan', 'Top-up', 'Payment', 'Closure', 'Auction'), allowNull: false },
        amount: money(),
        interest_amount: money(),
        principal_amount: money(),
        payment_mode: { type: Sequelize.STRING(30), allowNull: true },
        payment_reference: { type: Sequelize.STRING(60), allowNull: true },
        notes: { type: Sequelize.STRING(500), allowNull: true },
        created_by: { type: Sequelize.INTEGER, allowNull: true },
        created_at: Sequelize.DATE,
      });
      await queryInterface.addIndex('girvi_payments', ['payment_date']);
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('girvi_payments');
    await queryInterface.dropTable('girvi_items');
    await queryInterface.dropTable('girvi_loans');
  },
};
