'use strict';

const express = require('express');
const router = express.Router();

const ExchangeProductController = require('../controllers/exchangeController');
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
// Routes for ExchangeProduct
router.post('/', authenticate, ExchangeProductController.create);
router.put('/:id', authenticate, ExchangeProductController.update);
router.delete('/:id', authenticate, ExchangeProductController.delete);
router.get('/:id', authenticate, ExchangeProductController.getById);

module.exports = router;