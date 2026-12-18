const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/einvoiceController');

router.get('/', authenticate, hasPermission('read'), c.listBills);
router.get('/json', authenticate, hasPermission('read'), c.exportJson);
router.put('/:saleId', authenticate, hasPermission('write'), c.saveIrn);

module.exports = router;
