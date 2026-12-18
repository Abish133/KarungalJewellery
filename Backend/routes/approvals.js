const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const c = require('../controllers/approvalsController');

// Everyone who bills can ask; the controller checks who may decide or change limits.
router.get('/settings', authenticate, c.getSettings);
router.put('/settings', authenticate, c.saveSettings);
router.get('/', authenticate, c.listRequests);
router.get('/:id', authenticate, c.getRequest);
router.post('/', authenticate, c.createRequest);
router.post('/:id/decide', authenticate, c.decide);

module.exports = router;
