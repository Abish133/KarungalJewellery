'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert vendors
    await queryInterface.bulkInsert('vendors', [
      {
        name: 'Gold Suppliers Ltd',
        contact_person: 'Rajesh Kumar',
        phone: '9876543210',
        email: 'rajesh@goldsuppliers.com',
        address: '456 Gold Street, Mumbai',
        gst_number: '27ABCDE1234F1Z5',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        name: 'Diamond Merchants',
        contact_person: 'Priya Shah',
        phone: '9876543211',
        email: 'priya@diamondmerchants.com',
        address: '789 Diamond Plaza, Surat',
        gst_number: '24FGHIJ5678K2L6',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      },
      {
        name: 'Silver Crafts',
        contact_person: 'Amit Patel',
        phone: '9876543212',
        email: 'amit@silvercrafts.com',
        address: '321 Silver Lane, Jaipur',
        gst_number: '08KLMNO9012P3Q4',
        is_deleted: false,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        updated_by: 1
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('vendors', null, {});
  }
};