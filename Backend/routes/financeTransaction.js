const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { FinanceTransaction } = require('../models');
const crudController = require('../controllers/crudController');

const searchableFields = ['transaction_type', 'description'];

// GET all finance transactions - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(FinanceTransaction, searchableFields)
);

// POST create finance transaction - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  crudController.create(FinanceTransaction)
);

// PUT update finance transaction - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  crudController.update(FinanceTransaction)
);

// DELETE finance transaction (soft delete) - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(FinanceTransaction)
);

// PERMANENTLY DELETE finance transaction - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(FinanceTransaction)
);

module.exports = router;