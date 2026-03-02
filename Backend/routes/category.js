const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Category } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['category_name'];

// GET all categories - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Category, searchableFields)
);

// POST create category - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(Category)
);

// PUT update category - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(Category)
);

// DELETE category - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Category)
);

// PERMANENTLY DELETE category - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Category)
);

module.exports = router;


