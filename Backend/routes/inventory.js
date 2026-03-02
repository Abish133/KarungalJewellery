const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Inventory } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['available_quantity'];

// GET all categories - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Inventory, searchableFields)
);

// POST create category - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(Inventory)
);

// PUT update category - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(Inventory)
);

// DELETE category - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Inventory)
);

// PERMANENTLY DELETE category - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Inventory)
);

module.exports = router;


