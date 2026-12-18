const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/purchaseReturnsController');

router.get('/', authenticate, hasPermission('read'), c.listReturns);
router.get('/purchase/:purchaseId', authenticate, hasPermission('read'), c.returnableLines);
router.post('/', authenticate, hasPermission('write'), c.createReturn);

module.exports = router;
