const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/schemesController');

// loyalty points
router.get('/loyalty/:customerId', authenticate, hasPermission('read'), c.loyaltyHistory);
router.post('/loyalty/:customerId/redeem', authenticate, hasPermission('write'), c.redeemPoints);

// scheme members
router.get('/members', authenticate, hasPermission('read'), c.listMembers);
router.post('/members', authenticate, hasPermission('write'), c.enroll);
router.post('/members/:id/payments', authenticate, hasPermission('write'), c.payInstallment);
router.post('/members/:id/redeem', authenticate, hasPermission('write'), c.redeem);

// scheme plans
router.get('/', authenticate, hasPermission('read'), c.listSchemes);
router.post('/', authenticate, hasPermission('write'), c.saveScheme);
router.put('/:id', authenticate, hasPermission('write'), c.saveScheme);

module.exports = router;
