const express = require('express');
const router = express

.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Vendor } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['name', 'phone', 'email'];

// GET all vendors - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Vendor, searchableFields)
);

// POST create vendor - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(Vendor)
);

// PUT update vendor - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(Vendor)
);

// DELETE vendor - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Vendor)
);

// PERMANENTLY DELETE vendor - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Vendor)
);

module.exports = router;