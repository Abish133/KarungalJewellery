const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { InventorySettings } = require('../models');
const crudController = require('../controllers/crudController');
const { Op } = require('sequelize');
 
 
 
// GET all inventory settings - requires read permission
router.get('/',
  authenticate,
  hasPermission('read'),
  crudController.getAll(InventorySettings)
);
 
// GET inventory setting by ID
router.get('/:id',
  authenticate,
  hasPermission('read'),
  async (req, res) => {
    try {
      const id = req.params.id;
     
      // Check if id is a store_id or an inventory_setting_id
      const isNumeric = /^\d+$/.test(id);
     
      let record;
      if (isNumeric) {
        // First try to find by inventory_setting_id
        record = await InventorySettings.findOne({
          where: { inventory_setting_id: id, is_deleted: false }
        });
       
        // If not found, try by store_id
        if (!record) {
          record = await InventorySettings.findOne({
            where: { store_id: id, is_deleted: false }
          });
        }
      }
     
      if (!record) {
        return res.status(404).json({ message: 'Inventory setting not found' });
      }
     
      res.json(record);
    } catch (error) {
      console.error('Error fetching inventory setting:', error);
      res.status(500).json({ error: error.message });
    }
  }
);
 
// POST create inventory setting - requires write permission
router.post('/',
  authenticate,
  hasPermission('write'),
  async (req, res) => {
    try {
      // Check if setting already exists for this store
      const existingSetting = await InventorySettings.findOne({
        where: {
          store_id: req.body.store_id,
          is_deleted: false
        }
      });
     
      if (existingSetting) {
        return res.status(409).json({
          message: 'Inventory setting already exists for this store',
          name: 'SequelizeUniqueConstraintError'
        });
      }
     
      // Create the new setting
      const record = await InventorySettings.create(req.body);
      res.status(201).json(record);
    } catch (error) {
      console.error(`Error creating inventory setting: ${error.message}`);
      res.status(500).json({ error: error.message });
    }
  }
);
 
// PUT update inventory setting - requires write permission
router.put('/:id',
  authenticate,
  hasPermission('write'),
  crudController.update(InventorySettings)
);
 
// DELETE inventory setting - requires delete permission
router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(InventorySettings)
);
 
// PERMANENTLY DELETE inventory setting - requires delete permission
router.delete('/permanent/:id',
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(InventorySettings)
);
 
module.exports = router;