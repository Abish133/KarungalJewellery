const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Store } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['store_name'];

// GET all stores - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Store, searchableFields)
);

// POST create store - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(Store)
);

// PUT update store - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(Store)
);

// DELETE store - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Store)
);

// PERMANENTLY DELETE store - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Store)
);

module.exports = router;