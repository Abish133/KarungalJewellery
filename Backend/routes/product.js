

const express = require('express');
const router = express.Router();
const { authenticate, hasPermission ,hasRole} = require('../middleware/authMiddleware');
const { Category,Product,Subcategory } = require('../models');
const crudController = require('../controllers/crudController');
const { productAttributes, categoryAttributes, subcategoryAttributes, upload } = require('../utils');

const searchableFields = ['product_name'];

// const includeModels = [
//   {
//     model: Category,
//     as: 'Category',
//     attributes: categoryAttributes,
//   }, {
//     model: Subcategory,
//     as: 'Subcategory',
//     attributes: subcategoryAttributes,
//   }
// ];
// GET all categories - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  crudController.getAll(Product, searchableFields)
);

// POST create category - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  // hasRole('Admin'), 
  crudController.create(Product)
);

// PUT update category - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),

  crudController.update(Product)
);

// DELETE category - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(Product)
);

// PERMANENTLY DELETE category - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(Product)
);

module.exports = router;


