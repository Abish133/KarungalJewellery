// const express = require('express');
// const router = express.Router();
// const { authenticate, hasPermission } = require('../middleware/authMiddleware');
// const { Estimate, EstimateItems, CreditLedger, Customer, Store, Employee } = require('../models');
// const crudController = require('../controllers/crudController');
// const estimateController = require('../controllers/estimateController');

// const searchableFields = ['payment_mode', 'estimate_date', 'total_amount', 'invoice_id'];

// // GET all estimates - requires read permission
// router.get('/',
//   authenticate,
//   hasPermission('read'),
//   estimateController.getAllEstimatesWithCustomers
// );

// router.get('/:store_id/name',
//   authenticate,
//   hasPermission('read'),
//   estimateController.getStoreNameById
// );

// router.get('/estimatenumber',
//   authenticate,
//   hasPermission('read'),
//   estimateController.getNextEstimateNumber
// );

// router.get('/get/inventory',
//   authenticate,
//   hasPermission('read'),
//   estimateController.checkInventoryAvailability
// );

// router.get('/rate', 
//   authenticate,
//   hasPermission('read'),
//   estimateController.getAllRateMasters);

// // GET single estimate by ID - requires read permission
// router.get('/:estimate_id',
//   authenticate,
//   hasPermission('read'),
//   estimateController.getEstimateById
// );

// // POST create estimate with items and ledger - requires write permission
// router.post('/',
//   authenticate,
//   hasPermission('write'),
//   estimateController.createEstimateWithItemsAndLedger
// );

// // PUT update estimate - requires write permission
// router.put('/:id',
//   authenticate,
//   hasPermission('write'),
//   estimateController.updateEstimateWithItemsAndLedger
// );

// // DELETE estimate - requires delete permission
// router.delete('/:id',
//   authenticate,
//   hasPermission('delete'),
//   estimateController.deleteEstimateWithItemsAndLedger
// );

// // PERMANENTLY DELETE estimate - requires delete permission
// router.delete('/permanent/:id',
//   authenticate,
//   hasPermission('delete'),
//   estimateController.permanentlyDeleteEstimateWithItemsAndLedger
// );

// module.exports = router; 


const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { Estimate, EstimateItems, CreditLedger, Customer, Store, Employee } = require('../models');
const crudController = require('../controllers/crudController');
const estimateController = require('../controllers/estimateController');

const searchableFields = ['payment_mode', 'estimate_date', 'total_amount', 'invoice_id'];

// GET all estimates - requires read permission
router.get('/',
  authenticate,
  hasPermission('read'),
  estimateController.getAllEstimatesWithCustomers
);

router.get('/:store_id/name',
  authenticate,
  hasPermission('read'),
  estimateController.getStoreNameById
);

router.get('/estimatenumber',
  authenticate,
  hasPermission('read'),
  estimateController.getNextEstimateNumber
);

router.get('/get/inventory',
  authenticate,
  hasPermission('read'),
  estimateController.checkInventoryAvailability
);

router.get('/rate', 
  authenticate,
  hasPermission('read'),
  estimateController.getAllRateMasters);

// GET single estimate by ID - requires read permission
router.get('/:estimate_id',
  authenticate,
  hasPermission('read'),
  estimateController.getEstimateById
);

// POST create estimate with items and ledger - requires write permission
router.post('/',
  authenticate,
  hasPermission('write'),
  estimateController.createEstimateWithItemsAndLedger
);

// POST convert estimate into a GST sale invoice - requires write permission
router.post('/:id/convert',
  authenticate,
  hasPermission('write'),
  estimateController.convertEstimateToSale
);

// PUT update estimate - requires write permission
router.put('/:id',
  authenticate,
  hasPermission('write'),
  estimateController.updateEstimateWithItemsAndLedger
);

// DELETE estimate - requires delete permission
router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  estimateController.deleteEstimateWithItemsAndLedger
);

// PERMANENTLY DELETE estimate - requires delete permission
router.delete('/permanent/:id',
  authenticate,
  hasPermission('delete'),
  estimateController.permanentlyDeleteEstimateWithItemsAndLedger
);

module.exports = router; 