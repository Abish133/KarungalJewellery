const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Customer } = require('../models');
const crudController = require('../controllers/crudController');
const salesController=require('../controllers/customerController')

const searchableFields = ['name', 'phone', 'email', 'address'];
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Customer, searchableFields)
);

// POST create customer - requires write permission
router.post('/',
  authenticate,
  hasPermission('write'),
  crudController.create(Customer)
);

// PUT update customer - requires write permission
router.put('/:id',
  authenticate,
  hasPermission('write'),
  crudController.update(Customer)
);

// DELETE customer - requires delete permission
router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Customer)
);

// PERMANENTLY DELETE customer - requires delete permission
router.delete('/permanent/:id',
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Customer)
);

router.get('/search',
  salesController.searchCustomersByPhone);

module.exports = router;