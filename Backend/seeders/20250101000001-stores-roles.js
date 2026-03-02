'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('stores', [
      {
        store_id: 1,
        store_name: 'Abi Jewels Main Store',
        store_code: 'AJ001',
        address: 'No. 123, Main Road, Karungal, Tamil Nadu - 629157',
        phone: '9876543210',
        email: 'main@abijewels.com',
        GSTIN: '33AABCU9603R1ZM',
        PAN: 'AABCU9603R',
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      },
      {
        store_id: 2,
        store_name: 'Abi Jewels Branch Store',
        store_code: 'AJ002',
        address: 'No. 456, Market Street, Nagercoil, Tamil Nadu - 629001',
        phone: '9876543211',
        email: 'branch@abijewels.com',
        GSTIN: '33AABCU9603R1ZN',
        PAN: 'AABCU9603R',
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      }
    ]);

    await queryInterface.bulkInsert('role_masters', [
      {
        role_id: 1,
        role_name: 'Admin',
        description: 'Full system access with all permissions',
        permissions: JSON.stringify(['create', 'read', 'update', 'delete', 'manage_users', 'manage_roles', 'view_reports']),
        screen_access: JSON.stringify(['dashboard', 'sales', 'purchases', 'inventory', 'customers', 'vendors', 'products', 'employees', 'reports', 'settings']),
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      },
      {
        role_id: 2,
        role_name: 'Manager',
        description: 'Store manager with operational permissions',
        permissions: JSON.stringify(['create', 'read', 'update', 'view_reports']),
        screen_access: JSON.stringify(['dashboard', 'sales', 'purchases', 'inventory', 'customers', 'vendors', 'products', 'reports']),
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      },
      {
        role_id: 3,
        role_name: 'Sales Staff',
        description: 'Sales counter staff with limited access',
        permissions: JSON.stringify(['create', 'read']),
        screen_access: JSON.stringify(['dashboard', 'sales', 'customers', 'products']),
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      },
      {
        role_id: 4,
        role_name: 'Inventory Staff',
        description: 'Inventory management staff',
        permissions: JSON.stringify(['create', 'read', 'update']),
        screen_access: JSON.stringify(['dashboard', 'inventory', 'products', 'purchases']),
        created_at: new Date(),
        updated_at: new Date(),
        is_deleted: false
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('role_masters', null, {});
    await queryInterface.bulkDelete('stores', null, {});
  }
};
