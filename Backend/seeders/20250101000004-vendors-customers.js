'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('vendors', [
      {
        vendor_id: 1,
        name: 'Gold Suppliers India Pvt Ltd',
        phone: '9123456780',
        email: 'contact@goldsuppliers.com',
        address: 'No. 45, Wholesale Market, Mumbai, Maharashtra - 400001',
        purity_percentage: 99.90,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        vendor_id: 2,
        name: 'Silver Traders Co',
        phone: '9123456781',
        email: 'info@silvertraders.com',
        address: 'No. 78, Metal Street, Chennai, Tamil Nadu - 600001',
        purity_percentage: 99.50,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        vendor_id: 3,
        name: 'Diamond Imports Ltd',
        phone: '9123456782',
        email: 'sales@diamondimports.com',
        address: 'No. 12, Gem Plaza, Surat, Gujarat - 395001',
        purity_percentage: 100.00,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        vendor_id: 4,
        name: 'Platinum Metals Inc',
        phone: '9123456783',
        email: 'contact@platinummetals.com',
        address: 'No. 89, Industrial Area, Bangalore, Karnataka - 560001',
        purity_percentage: 95.00,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        vendor_id: 5,
        name: 'Precious Metals Wholesale',
        phone: '9123456784',
        email: 'info@preciousmetals.com',
        address: 'No. 34, Market Road, Delhi - 110001',
        purity_percentage: 99.99,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      }
    ]);

    await queryInterface.bulkInsert('customers', [
      {
        customer_id: 1,
        name: 'Ramesh Krishnan',
        phone: '9876501234',
        email: 'ramesh.k@email.com',
        address: 'No. 15, Temple Street, Karungal, Tamil Nadu - 629157',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 2,
        name: 'Kavitha Menon',
        phone: '9876501235',
        email: 'kavitha.m@email.com',
        address: 'No. 28, Lake View, Nagercoil, Tamil Nadu - 629001',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 3,
        name: 'Vijay Kumar',
        phone: '9876501236',
        email: 'vijay.kumar@email.com',
        address: 'No. 42, Gandhi Road, Marthandam, Tamil Nadu - 629165',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 4,
        name: 'Anitha Rajendran',
        phone: '9876501237',
        email: 'anitha.r@email.com',
        address: 'No. 67, Beach Road, Colachel, Tamil Nadu - 629251',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 5,
        name: 'Prakash Nair',
        phone: '9876501238',
        email: 'prakash.nair@email.com',
        address: 'No. 91, Market Street, Thuckalay, Tamil Nadu - 629175',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 6,
        name: 'Deepa Suresh',
        phone: '9876501239',
        email: 'deepa.s@email.com',
        address: 'No. 103, Church Road, Karungal, Tamil Nadu - 629157',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 7,
        name: 'Karthik Balan',
        phone: '9876501240',
        email: 'karthik.b@email.com',
        address: 'No. 125, Station Road, Nagercoil, Tamil Nadu - 629001',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        customer_id: 8,
        name: 'Sangeetha Pillai',
        phone: '9876501241',
        email: 'sangeetha.p@email.com',
        address: 'No. 148, Hill View, Kanyakumari, Tamil Nadu - 629702',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('customers', null, {});
    await queryInterface.bulkDelete('vendors', null, {});
  }
};
