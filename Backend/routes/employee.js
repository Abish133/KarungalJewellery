const express = require('express');
const router = express.Router();
const { authenticate, hasPermission, hasRole } = require('../middleware/authMiddleware');
const { EmployeeMaster } = require('../models');
const crudController = require('../controllers/crudController');
 
const searchableFields = ['full_name', 'email', 'username', 'phone'];
 
// GET all employees - requires read permission
router.get('/',
  authenticate,
  hasPermission('read'),
  crudController.getAll(EmployeeMaster, searchableFields)
);
 
// GET single employee by ID - requires read permission
router.get('/:id',
  authenticate,
  hasPermission('read'),
  (req, res) => {
    req.body = { id: req.params.id };
    return crudController.getById(EmployeeMaster, searchableFields)(req, res);
  }
);
 
// GET employees by role - requires read permission
router.get('/role/:roleId',
  authenticate,
  hasPermission('read'),
  (req, res) => {
    req.body = { role_id: req.params.roleId };
    return crudController.getAll(EmployeeMaster, searchableFields)(req, res);
  }
);
 
// POST create employee - requires write permission and Admin or Manager role
router.post('/',
  authenticate,
  hasPermission('write'),
  hasRole(['Admin', 'Manager']),
  crudController.create(EmployeeMaster)
);
 
// PUT update employee - requires write permission
router.put('/:id',
  authenticate,
  hasPermission('write'),
  crudController.update(EmployeeMaster)
);
 
// DELETE employee - requires delete permission and Admin role
router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  hasRole('Admin'),
  crudController.deleteRecord(EmployeeMaster)
);
 
// Export the router
module.exports = router;
 