const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const r = require('../controllers/reportsController');

router.get('/daybook', authenticate, hasPermission('read'), r.dayBook);
router.get('/sales-register', authenticate, hasPermission('read'), r.salesRegister);
router.get('/gst', authenticate, hasPermission('read'), r.gstSummary);
router.get('/stock', authenticate, hasPermission('read'), r.stockReport);
router.get('/weight', authenticate, hasPermission('read'), r.weightMovement);
router.get('/outstanding', authenticate, hasPermission('read'), r.outstanding);
router.get('/staff', authenticate, hasPermission('read'), r.staffPerformance);
router.get('/occasions', authenticate, hasPermission('read'), r.upcomingOccasions);
router.get('/profit', authenticate, hasPermission('read'), r.profitReport);
router.get('/customer-history', authenticate, hasPermission('read'), r.customerHistory);

module.exports = router;
