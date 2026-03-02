'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('subcategories', {
      subcategory_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      subcategory_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      value_added: {
        type: Sequelize.DECIMAL(5, 3),
        allowNull: false
      },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      created_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      updated_by: {
        type: Sequelize.INTEGER,
        references: { model: 'employee_masters', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('subcategories');
  }
};
