const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Subcategory } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['subcategory_name'];

// GET all categories - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Subcategory, searchableFields)
);

// POST create category - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(Subcategory)
);

// PUT update category - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(Subcategory)
);

// DELETE category - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Subcategory)
);

// PERMANENTLY DELETE category - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Subcategory)
);

module.exports = router;


