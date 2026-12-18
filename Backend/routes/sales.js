const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Sale, SaleItems, CreditLedger, Customer, Store, Employee } = require('../models');
const crudController = require('../controllers/crudController');
const salesController = require('../controllers/salesController');

const searchableFields = ['payment_mode', 'sale_date', 'total_amount', 'invoice_id'];

// Specific routes first (before parameterized routes)
router.get('/invoice',
  authenticate,
  hasPermission('read'),
  salesController.getNextInvoiceId
);

router.get('/get/inventory',
  authenticate,
  hasPermission('read'),
  salesController.checkInventoryAvailability
);

router.get('/rate', 
  authenticate,
  hasPermission('read'),
  salesController.getAllRateMasters);

// GET all sales - requires read permission
router.get('/',
  authenticate,
  hasPermission('read'),
  salesController.getAllSalesWithCustomers
);

// Parameterized routes last
router.get('/:store_id/name',
  authenticate,
  hasPermission('read'),
  salesController.getStoreNameById
);

// GET single sale by ID - requires read permission
router.get('/:sale_id',
  authenticate,
  hasPermission('read'),
  salesController.getSaleById
);

// POST create sale with items and ledger - requires write permission
router.post('/',
  authenticate,
  hasPermission('write'),
  salesController.createSaleWithItemsAndLedger
);

// PUT update sale - requires write permission
router.put('/:id',
  authenticate,
  hasPermission('write'),
  salesController.updateSaleWithItemsAndLedger
);

// CANCEL sale (keeps the bill, restores stock) - requires delete permission
router.post('/:id/cancel',
  authenticate,
  hasPermission('delete'),
  salesController.deleteSaleWithItemsAndLedger
);

// DELETE sale = cancel (body: { reason }) - requires delete permission
router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  salesController.deleteSaleWithItemsAndLedger
);

// PERMANENTLY DELETE sale - requires delete permission
router.delete('/permanent/:id',
  authenticate,
  hasPermission('delete'),
  salesController.permanentlyDeleteSaleWithItemsAndLedger
);

module.exports = router;