const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { RoleMaster } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['role_name'];

// GET all categories - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(RoleMaster, searchableFields)
);

// POST create category - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(RoleMaster)
);

// PUT update category - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(RoleMaster)
);

// DELETE category - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(RoleMaster)
);

// PERMANENTLY DELETE category - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(RoleMaster)
);

module.exports = router;


