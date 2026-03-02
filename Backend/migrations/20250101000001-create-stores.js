'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('stores', {
      store_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      store_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      store_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true
      },
      address: Sequelize.TEXT,
      phone: Sequelize.STRING(20),
      email: Sequelize.STRING(100),
      image: Sequelize.TEXT({ length: 'medium' }),
      GSTIN: Sequelize.STRING(50),
      PAN: Sequelize.STRING(50),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      deleted_at: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('stores');
  }
};
