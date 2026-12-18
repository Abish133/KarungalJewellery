const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const c = require('../controllers/stockDetailController');

const read = [authenticate, hasPermission('read')];
const write = [authenticate, hasPermission('write')];

// piece tags
router.get('/pieces', ...read, c.listPieces);
router.post('/pieces/generate', ...write, c.generatePieces);
router.get('/pieces/lookup/:code', ...read, c.lookupPiece);
router.put('/pieces/:id', ...write, c.updatePiece);

// diamonds / gemstones
router.get('/stones', ...read, c.listStones);
router.put('/stones/:productId', ...write, c.saveStones);

// old gold and melting
router.get('/oldgold', ...read, c.listOldGold);
router.put('/oldgold/:id', ...write, c.setOldGoldPurity);
router.get('/melting', ...read, c.listBatches);
router.post('/melting', ...write, c.createBatch);
router.post('/melting/:id/receive', ...write, c.receiveBatch);

// buy-back
router.get('/buybacks', ...read, c.listBuybacks);
router.get('/buybacks/lines', ...read, c.buybackLines);
router.post('/buybacks', ...write, c.createBuyback);

module.exports = router;
