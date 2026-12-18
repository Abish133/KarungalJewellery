const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/stockOpsController');

router.get('/checks', authenticate, hasPermission('read'), c.listChecks);
router.post('/checks', authenticate, hasPermission('write'), c.saveCheck);

router.get('/transfers', authenticate, hasPermission('read'), c.listTransfers);
router.post('/transfers', authenticate, hasPermission('write'), c.createTransfer);
router.post('/transfers/:id/receive', authenticate, hasPermission('write'), c.receiveTransfer);
router.post('/transfers/:id/cancel', authenticate, hasPermission('write'), c.cancelTransfer);

module.exports = router;
