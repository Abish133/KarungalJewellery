const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const c = require('../controllers/adminController');

router.get('/', authenticate, c.adminOnly, c.listAudit);

module.exports = router;
