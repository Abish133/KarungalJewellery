const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { RateMaster, Category } = require('../models');
// const { RateMaster, Category } = require('../models');
const crudController = require('../controllers/crudController');
const Logger = require('../utils/logger');
// const { Op, Sequelize } = require('sequelize');
const { Op, Sequelize } = require('sequelize');

const searchableFields = ['rate_per_gram']; 


// Standard CRUD operations
router.get('/',
  authenticate,
  hasPermission('read'),
  crudController.getAll(RateMaster, searchableFields)
);


router.post('/',
  authenticate,
  hasPermission('write'),
  crudController.create(RateMaster)
);

router.put('/:id',
  authenticate,
  hasPermission('write'),
  crudController.update(RateMaster)
);

router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(RateMaster)
);

router.delete('/:id',
  authenticate,
  hasPermission('delete'),
  crudController.deleteRecord(RateMaster)
);
router.delete('/permanent/:id',
  authenticate,
  hasPermission('delete'),
  crudController.permanentlyDeleteRecord(RateMaster)
);

// Get latest rates
router.get('/latest', authenticate, async (req, res) => {
  try {
    // Get the latest rate for each category
    const latestRates = await RateMaster.findAll({
      where: { is_deleted: false, purity_percentage: null }, // pure-metal rates only
      attributes: [
        'rate_id',
        'category_id',
        'rate_per_gram',
        'rate_date',
        'category_id',
        'rate_per_gram',
        'rate_date',
        'created_at'
      ],
      order: [
        ['category_id', 'ASC'],
        ['rate_date', 'DESC']
      ],
      include: [
        {
          model: Category,
          as: 'Category',
          attributes: ['category_name']
        }
        ['category_id', 'ASC'],
        ['rate_date', 'DESC']
      ],
      include: [
        {
          model: Category,
          as: 'Category',
          attributes: ['category_name']
        }
      ]
    });
    
    // Process to get only the latest rate for each category
    
    // Process to get only the latest rate for each category
    const uniqueRates = {};
    latestRates.forEach(rate => {
      const key = `${rate.category_id}`;
      if (!uniqueRates[key] || new Date(rate.rate_date) > new Date(uniqueRates[key].rate_date)) {
        uniqueRates[key] = rate;
      }
    });
    
    
    return res.status(200).json({
      status: 'success',
      data: Object.values(uniqueRates)
    });
  } catch (error) {
    Logger.error(`Error fetching latest rates: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Error fetching latest rates',
      error: error.message
    });
  }
});

// Get latest rates with trend information
router.get('/latest-with-trend', authenticate, async (req, res) => {
  try {
    // Get all rates ordered by date (desc) for each category
    const allRates = await RateMaster.findAll({
      where: { is_deleted: false, purity_percentage: null }, // pure-metal rates only
      attributes: [
        'rate_id',
        'category_id',
        'rate_per_gram',
        'rate_date',
        'created_at'
      ],
      order: [
        ['category_id', 'ASC'],
        ['rate_date', 'DESC']
      ],
      include: [
        {
          model: Category,
          as: 'Category',
          attributes: ['category_name']
        }
      ]
    });
    
    // Group rates by category_id
    const ratesByCategory = {};
    allRates.forEach(rate => {
      if (!ratesByCategory[rate.category_id]) {
        ratesByCategory[rate.category_id] = [];
      }
      ratesByCategory[rate.category_id].push(rate);
    });
    
    // Process to get the latest and previous rate for each category
    const ratesWithTrend = [];
    
    Object.keys(ratesByCategory).forEach(categoryId => {
      const categoryRates = ratesByCategory[categoryId];
      
      if (categoryRates.length > 0) {
        const latestRate = categoryRates[0]; // First rate is the latest because of ordering
        
        // Initialize trend data
        const trendData = {
          ...latestRate.toJSON(),
          previous_rate: null,
          trend: 0,
          percentage_change: 0
        };
        
        // If we have a previous rate for comparison
        if (categoryRates.length > 1) {
          const previousRate = categoryRates[1];
          
          trendData.previous_rate = previousRate.rate_per_gram;
          
          // Calculate trend and percentage change
          const currentRate = parseFloat(latestRate.rate_per_gram);
          const prevRate = parseFloat(previousRate.rate_per_gram);
          
          if (currentRate > prevRate) {
            trendData.trend = 1; // Increasing
          } else if (currentRate < prevRate) {
            trendData.trend = -1; // Decreasing
          }
          
          // Calculate percentage change
          if (prevRate > 0) {
            trendData.percentage_change = ((currentRate - prevRate) / prevRate) * 100;
          }
        }
        
        ratesWithTrend.push(trendData);
      }
    });
    
    return res.status(200).json({
      status: 'success',
      data: ratesWithTrend
    });
  } catch (error) {
    Logger.error(`Error fetching rates with trend: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Error fetching rates with trend',
      error: error.message
    });
  }
});

// Form-specific endpoints (if needed)
router.post('/formdata', 
  authenticate, 
  hasPermission('write'),
  crudController.createWODuplicates(RateMaster, ['category_id', 'rate_date'])
);

router.post('/getById', 
  authenticate, 
  hasPermission('read'),
  crudController.getAllById(RateMaster)
);

router.put('/formdata', 
  authenticate, 
  hasPermission('write'),
  crudController.updateByID(RateMaster, ['category_id', 'rate_date'])
);

// Get rate by ID
router.get('/:id', 
  authenticate, 
  hasPermission('read'),
  crudController.getById(RateMaster)
);

// Get latest rates with trend information
router.get('/latest-with-trend', authenticate, async (req, res) => {
  try {
    // Get all rates ordered by date (desc) for each category
    const allRates = await RateMaster.findAll({
      where: { is_deleted: false, purity_percentage: null }, // pure-metal rates only
      attributes: [
        'rate_id',
        'category_id',
        'rate_per_gram',
        'rate_date',
        'created_at'
      ],
      order: [
        ['category_id', 'ASC'],
        ['rate_date', 'DESC']
      ],
      include: [
        {
          model: Category,
          as: 'Category',
          attributes: ['category_name']
        }
      ]
    });
    
    // Group rates by category_id
    const ratesByCategory = {};
    allRates.forEach(rate => {
      if (!ratesByCategory[rate.category_id]) {
        ratesByCategory[rate.category_id] = [];
      }
      ratesByCategory[rate.category_id].push(rate);
    });
    
    // Process to get the latest and previous rate for each category
    const ratesWithTrend = [];
    
    Object.keys(ratesByCategory).forEach(categoryId => {
      const categoryRates = ratesByCategory[categoryId];
      
      if (categoryRates.length > 0) {
        const latestRate = categoryRates[0]; // First rate is the latest because of ordering
        
        // Initialize trend data
        const trendData = {
          ...latestRate.toJSON(),
          previous_rate: null,
          trend: 0,
          percentage_change: 0
        };
        
        // If we have a previous rate for comparison
        if (categoryRates.length > 1) {
          const previousRate = categoryRates[1];
          
          trendData.previous_rate = previousRate.rate_per_gram;
          
          // Calculate trend and percentage change
          const currentRate = parseFloat(latestRate.rate_per_gram);
          const prevRate = parseFloat(previousRate.rate_per_gram);
          
          if (currentRate > prevRate) {
            trendData.trend = 1; // Increasing
          } else if (currentRate < prevRate) {
            trendData.trend = -1; // Decreasing
          }
          
          // Calculate percentage change
          if (prevRate > 0) {
            trendData.percentage_change = ((currentRate - prevRate) / prevRate) * 100;
          }
        }
        
        ratesWithTrend.push(trendData);
      }
    });
    
    return res.status(200).json({
      status: 'success',
      data: ratesWithTrend
    });
  } catch (error) {
    Logger.error(`Error fetching rates with trend: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Error fetching rates with trend',
      error: error.message
    });
  }
});

// Form-specific endpoints (if needed)
router.post('/formdata', 
  authenticate, 
  hasPermission('write'),
  crudController.createWODuplicates(RateMaster, ['category_id', 'rate_date'])
);

router.post('/getById', 
  authenticate, 
  hasPermission('read'),
  crudController.getAllById(RateMaster)
);

router.put('/formdata', 
  authenticate, 
  hasPermission('write'),
  crudController.updateByID(RateMaster, ['category_id', 'rate_date'])
);

// Get rate by ID
router.get('/:id', 
  authenticate, 
  hasPermission('read'),
  crudController.getById(RateMaster)
);

module.exports = router;

module.exports = router;