'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('role_masters', {
      role_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      role_name: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      description: Sequelize.TEXT,
      permissions: Sequelize.TEXT,
      screen_access: Sequelize.TEXT,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      created_by: Sequelize.INTEGER,
      updated_by: Sequelize.INTEGER,
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('role_masters');
  }
};
