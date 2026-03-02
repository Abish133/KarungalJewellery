'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_masters', {
      employee_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      role_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'role_masters', key: 'role_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'stores', key: 'store_id' },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      username: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: ''
      },
      full_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },
      phone: Sequelize.STRING(20),
      address: Sequelize.TEXT,
      date_of_birth: Sequelize.DATE,
      joining_date: Sequelize.DATE,
      profile_image: Sequelize.TEXT({ length: 'medium' }),
      last_login: Sequelize.DATE,
      password_reset_token: Sequelize.STRING(100),
      password_reset_expires: Sequelize.DATE,
      account_status: {
        type: Sequelize.ENUM('Active', 'Inactive', 'Suspended', 'Terminated'),
        defaultValue: 'Active'
      },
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
    await queryInterface.dropTable('employee_masters');
  }
};
