const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/jobsController');

router.get('/karigars', authenticate, hasPermission('read'), c.listKarigars);
router.post('/karigars', authenticate, hasPermission('write'), c.saveKarigar);
router.put('/karigars/:id', authenticate, hasPermission('write'), c.saveKarigar);

router.get('/', authenticate, hasPermission('read'), c.listJobs);
router.post('/', authenticate, hasPermission('write'), c.createJob);
router.put('/:id', authenticate, hasPermission('write'), c.updateJob);
router.post('/:id/status', authenticate, hasPermission('write'), c.moveJob);

module.exports = router;
