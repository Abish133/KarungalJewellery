const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/tallyController');

router.get('/export', authenticate, hasPermission('read'), c.exportVouchers);

module.exports = router;
