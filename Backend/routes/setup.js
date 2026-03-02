'use strict';

const express = require('express');
const router = express.Router();
const { checkSetupStatus, createSetup } = require('../controllers/setupController');

// GET check if setup is needed (no auth required)
router.get('/status', checkSetupStatus);

// POST create initial setup: store, role, admin in single transaction (no auth required)
router.post('/', createSetup);

module.exports = router;
