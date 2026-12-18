'use strict';

/** Customer orders & repairs (job cards) and the goldsmiths (karigars) they go to. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const money = { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 };
    const grams = { type: Sequelize.DECIMAL(10, 3), allowNull: false, defaultValue: 0 };

    await queryInterface.createTable('karigars', {
      karigar_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(100), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: true },
      specialty: { type: Sequelize.STRING(100), allowNull: true },
      address: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });

    await queryInterface.createTable('job_cards', {
      job_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      job_number: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      job_type: { type: Sequelize.ENUM('Order', 'Repair'), allowNull: false },
      store_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'stores', key: 'store_id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE',
      },
      customer_id: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'customers', key: 'customer_id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE',
      },
      karigar_id: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'karigars', key: 'karigar_id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL',
      },
      category_id: { type: Sequelize.INTEGER, allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: false },
      design_ref: { type: Sequelize.STRING(255), allowNull: true },
      purity: { type: Sequelize.STRING(20), allowNull: true },
      approx_weight: grams,
      customer_metal_weight: grams,
      issued_weight: grams,
      received_weight: grams,
      estimated_amount: money,
      advance_amount: money,
      advance_mode: { type: Sequelize.STRING(20), allowNull: true },
      labour_charge: money,
      final_amount: money,
      due_date: { type: Sequelize.DATEONLY, allowNull: true },
      status: {
        type: Sequelize.ENUM('Received', 'With Karigar', 'Ready', 'Delivered', 'Cancelled'),
        allowNull: false,
        defaultValue: 'Received',
      },
      delivered_at: { type: Sequelize.DATE, allowNull: true },
      history: { type: Sequelize.TEXT, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
    await queryInterface.addIndex('job_cards', ['status']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('job_cards');
    await queryInterface.dropTable('karigars');
  },
};
