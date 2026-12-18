const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/girviController');

const read = [authenticate, hasPermission('read')];
const write = [authenticate, hasPermission('write')];

router.get('/', ...read, c.listLoans);
router.get('/summary', ...read, c.summary);
router.get('/:id', ...read, c.getLoan);
router.post('/', ...write, c.createLoan);
router.post('/:id/pay', ...write, c.receivePayment);
router.post('/:id/topup', ...write, c.topUp);
router.post('/:id/renew', ...write, c.renewLoan);
router.post('/:id/auction', ...write, c.auctionLoan);

module.exports = router;
