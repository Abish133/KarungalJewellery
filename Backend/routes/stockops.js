const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/stockOpsController');

router.get('/checks', authenticate, hasPermission('read'), c.listChecks);
router.post('/checks', authenticate, hasPermission('write'), c.saveCheck);

module.exports = router;
