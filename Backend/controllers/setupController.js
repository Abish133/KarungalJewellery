'use strict';

const Joi = require('joi');
const { responseHandler } = require('../utils');
const Logger = require('../utils/logger');
const { Store, RoleMaster, EmployeeMaster } = require('../models');

/**
 * Check if initial setup is needed (database has no employees)
 */
const checkSetupStatus = async (req, res) => {
  try {
    const employeeCount = await EmployeeMaster.count();
    const canSetup = employeeCount === 0;

    return responseHandler(res, {
      data: { canSetup },
      status: 'success',
      message: canSetup ? 'Setup required' : 'Setup already completed',
      statusCode: 200,
    });
  } catch (error) {
    Logger.error(`Error checking setup status: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Failed to check setup status',
      statusCode: 500,
      error: error.message,
    });
  }
};

const setupSchema = Joi.object({
  store: Joi.object({
    store_name: Joi.string().min(1).max(100).required().messages({
      'string.empty': 'Store name is required',
    }),
    store_code: Joi.string().min(1).max(20).required().messages({
      'string.empty': 'Store code is required',
    }),
    address: Joi.string().allow('', null).max(500),
    phone: Joi.string().allow('', null).max(20),
    email: Joi.string().email().allow('', null).max(100),
    GSTIN: Joi.string().allow('', null).max(50),
    PAN: Joi.string().allow('', null).max(50),
  }).required(),

  role: Joi.object({
    role_name: Joi.string().min(1).max(50).required().messages({
      'string.empty': 'Role name is required',
    }),
    description: Joi.string().allow('', null).max(500),
  }).required(),

  admin: Joi.object({
    username: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Username is required',
      'string.min': 'Username must be at least 2 characters',
    }),
    password: Joi.string().min(6).required().messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 6 characters',
    }),
    full_name: Joi.string().min(2).max(100).required().messages({
      'string.empty': 'Full name is required',
    }),
    email: Joi.string().email().required().messages({
      'string.empty': 'Email is required',
      'string.email': 'Please provide a valid email address',
    }),
    phone: Joi.string().allow('', null).max(20),
    address: Joi.string().allow('', null).max(500),
  }).required(),
});

/**
 * Create initial setup: store, role, and admin user in a single transaction
 * Only allowed when database has no employees
 */
const createSetup = async (req, res) => {
  const { error } = setupSchema.validate(req.body);
  if (error) {
    Logger.warn(`Setup validation failed: ${error.details[0].message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.details[0].message,
      statusCode: 400,
      error: 'Validation error',
    });
  }

  const { store: storeData, role: roleData, admin: adminData } = req.body;
  const t = await require('../models').sequelize.transaction();

  try {
    const employeeCount = await EmployeeMaster.count({ transaction: t });
    if (employeeCount > 0) {
      await t.rollback();
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Setup already completed. Cannot create initial data again.',
        statusCode: 403,
        error: 'Setup already completed',
      });
    }

    const store = await Store.create(
      {
        store_name: storeData.store_name,
        store_code: storeData.store_code,
        address: storeData.address || null,
        phone: storeData.phone || null,
        email: storeData.email || null,
        GSTIN: storeData.GSTIN || null,
        PAN: storeData.PAN || null,
        is_deleted: false,
      },
      { transaction: t }
    );

    const role = await RoleMaster.create(
      {
        role_name: roleData.role_name,
        description: roleData.description || null,
        permissions: [
          'create',
          'read',
          'update',
          'delete',
          'manage_users',
          'manage_roles',
          'view_reports',
        ],
        screen_access: [
          'dashboard',
          'sales',
          'purchases',
          'inventory',
          'customers',
          'vendors',
          'products',
          'employees',
          'reports',
          'settings',
        ],
        is_deleted: false,
      },
      { transaction: t }
    );

    await EmployeeMaster.create(
      {
        role_id: role.role_id,
        store_id: store.store_id,
        username: adminData.username,
        password: adminData.password,
        full_name: adminData.full_name,
        email: adminData.email,
        phone: adminData.phone || null,
        address: adminData.address || null,
        account_status: 'Active',
        is_deleted: false,
      },
      { transaction: t }
    );

    await t.commit();

    Logger.info('Initial setup completed successfully');
    return responseHandler(res, {
      data: {
        store_id: store.store_id,
        role_id: role.role_id,
        message: 'Setup completed. You can now login with the admin credentials.',
      },
      status: 'success',
      message: 'Setup completed successfully',
      statusCode: 201,
    });
  } catch (err) {
    await t.rollback();
    Logger.error(`Setup failed: ${err.message}`);

    let message = 'Setup failed. Please try again.';
    let statusCode = 500;

    if (err.name === 'SequelizeUniqueConstraintError') {
      const field = err.errors?.[0]?.path || 'field';
      message = `${field} already exists. Please use a different value.`;
      statusCode = 400;
    } else if (err.name === 'SequelizeValidationError') {
      message = err.errors?.[0]?.message || 'Validation failed';
      statusCode = 400;
    }

    return responseHandler(res, {
      data: null,
      status: 'error',
      message,
      statusCode,
      error: err.message,
    });
  }
};

module.exports = {
  checkSetupStatus,
  createSetup,
};
