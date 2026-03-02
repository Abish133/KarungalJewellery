'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const employees = [
      {
        employee_id: 1,
        role_id: 1,
        store_id: 1,
        username: 'admin',
        password_hash: await bcrypt.hash('admin123', 10),
        full_name: 'Rajesh Kumar',
        email: 'rajesh.admin@abijewels.com',
        phone: '9876543210',
        address: 'No. 10, Admin Street, Karungal',
        date_of_birth: new Date('1985-05-15'),
        joining_date: new Date('2020-01-01'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      },
      {
        employee_id: 2,
        role_id: 2,
        store_id: 1,
        username: 'manager1',
        password_hash: await bcrypt.hash('manager123', 10),
        full_name: 'Priya Sharma',
        email: 'priya.manager@abijewels.com',
        phone: '9876543211',
        address: 'No. 20, Manager Lane, Karungal',
        date_of_birth: new Date('1990-08-20'),
        joining_date: new Date('2021-03-15'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        employee_id: 3,
        role_id: 3,
        store_id: 1,
        username: 'sales1',
        password_hash: await bcrypt.hash('sales123', 10),
        full_name: 'Arun Patel',
        email: 'arun.sales@abijewels.com',
        phone: '9876543212',
        address: 'No. 30, Sales Road, Karungal',
        date_of_birth: new Date('1995-03-10'),
        joining_date: new Date('2022-06-01'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        employee_id: 4,
        role_id: 4,
        store_id: 1,
        username: 'inventory1',
        password_hash: await bcrypt.hash('inventory123', 10),
        full_name: 'Meena Devi',
        email: 'meena.inventory@abijewels.com',
        phone: '9876543213',
        address: 'No. 40, Inventory Street, Karungal',
        date_of_birth: new Date('1992-11-25'),
        joining_date: new Date('2021-09-10'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        employee_id: 5,
        role_id: 2,
        store_id: 2,
        username: 'manager2',
        password_hash: await bcrypt.hash('manager123', 10),
        full_name: 'Suresh Babu',
        email: 'suresh.manager@abijewels.com',
        phone: '9876543214',
        address: 'No. 50, Branch Road, Nagercoil',
        date_of_birth: new Date('1988-07-12'),
        joining_date: new Date('2020-11-20'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      },
      {
        employee_id: 6,
        role_id: 3,
        store_id: 2,
        username: 'sales2',
        password_hash: await bcrypt.hash('sales123', 10),
        full_name: 'Lakshmi Iyer',
        email: 'lakshmi.sales@abijewels.com',
        phone: '9876543215',
        address: 'No. 60, Market Street, Nagercoil',
        date_of_birth: new Date('1996-02-18'),
        joining_date: new Date('2023-01-05'),
        account_status: 'Active',
        created_at: new Date(),
        updated_at: new Date(),
        created_by: 1,
        is_deleted: false
      }
    ];

    await queryInterface.bulkInsert('employee_masters', employees);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('employee_masters', null, {});
  }
};
