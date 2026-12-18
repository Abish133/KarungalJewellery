const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/remindersController');

router.get('/', authenticate, hasPermission('read'), c.today);
router.get('/log', authenticate, hasPermission('read'), c.log);
router.post('/run', authenticate, hasPermission('write'), c.runNow);
router.post('/mark', authenticate, hasPermission('write'), c.mark);
router.post('/test-sms', authenticate, hasPermission('write'), c.testSms);

module.exports = router;
