const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/returnsController');

// Advance receipts (booking / rate-lock money)
router.get('/advances', authenticate, hasPermission('read'), c.listAdvances);
router.post('/advances', authenticate, hasPermission('write'), c.createAdvance);
router.post('/advances/:id/close', authenticate, hasPermission('write'), c.closeAdvance);

// Sales returns / credit notes
router.get('/', authenticate, hasPermission('read'), c.listReturns);
router.get('/sale/:saleId', authenticate, hasPermission('read'), c.getReturnableLines);
router.post('/', authenticate, hasPermission('write'), c.createReturn);

module.exports = router;
