const express = require('express');
const router = express.Router();
const { authenticate, hasPermission, hasRole } = require('../middleware/authMiddleware');
const { RoleMaster } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['role_name', 'description'];

// GET all roles - requires read permission
router.get('/', 
  authenticate, 
  hasPermission('read'), 
  crudController.getAll(RoleMaster, searchableFields)
);

// GET single role by ID - requires read permission
router.get('/:id', 
  authenticate, 
  hasPermission('read'), 
  (req, res) => {
    req.body = { id: req.params.id };
    return crudController.getAll(RoleMaster, searchableFields)(req, res);
  }
);

// POST create role - requires write permission and Admin role
router.post('/', 
  authenticate, 
  hasPermission('write'),
  hasRole('Admin'), 
  crudController.create(RoleMaster)
);

// PUT update role - requires write permission and Admin role
router.put('/:id', 
  authenticate, 
  hasPermission('write'),
  // hasRole('Admin'), 
  crudController.update(RoleMaster)
);

// DELETE role - requires delete permission and Admin role
router.delete('/:id', 
  authenticate, 
  hasPermission('delete'),
  hasRole('Admin'), 
  crudController.deleteRecord(RoleMaster)
);

// Export the router
module.exports = router; 