const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Purchase, PurchaseItem, CreditLedger,Vendor,Store,Employee } = require('../models');
const crudController = require('../controllers/crudController');
const purchaseController = require('../controllers/purchaseController');

const searchableFields = ['purchase_date', 'payment_mode'];

// GET all purchases - requires read permission
router.get('/', 
  authenticate,
  hasPermission('read'),
  purchaseController.getAllPurchases
);

// GET single purchase by ID - requires read permission
router.get('/:id',
  authenticate,
  hasPermission('read'),
  purchaseController.getPurchaseById
);

// POST create purchase with items and ledger - requires write permission
router.post('/', 
  authenticate,
  hasPermission('write'),
  purchaseController.createPurchaseWithItemsAndLedger
);

// PUT update purchase - requires write permission
router.put('/:id', 
  authenticate,
  hasPermission('write'),
  purchaseController.updatePurchaseWithItemsAndLedger
);

// DELETE purchase - requires delete permission
router.delete('/:id', 
  authenticate,
  hasPermission('delete'),
  purchaseController.deletePurchaseWithItemsAndLedger
);

// PERMANENTLY DELETE purchase - requires delete permission
router.delete('/permanent/:id', 
  authenticate,
  hasPermission('delete'),
  purchaseController.permanentlyDeletePurchaseWithItemsAndLedger
);


module.exports = router;