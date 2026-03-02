// 'use strict';

// const fs = require('fs');
// const path = require('path');
// const Sequelize = require('sequelize');
// const process = require('process');
// const basename = path.basename(__filename);
// const env = process.env.NODE_ENV || 'development';
// const config = require(__dirname + '/../config/config.js')[env];
// const db = {};

// let sequelize;
// if (config.use_env_variable) {
//   sequelize = new Sequelize(process.env[config.use_env_variable], config);
// } else {
//   sequelize = new Sequelize(config.database, config.username, config.password, config);
// }

// fs
//   .readdirSync(__dirname)
//   .filter(file => {
//     return (
//       file.indexOf('.') !== 0 &&
//       file !== basename &&
//       file.slice(-3) === '.js' &&
//       file.indexOf('.test.js') === -1
//     );
//   })
//   .forEach(file => {
//     const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
//     db[model.name] = model;
//   });

// // Define custom associations after all models are initialized
// Object.keys(db).forEach(modelName => {
//   if (db[modelName].associate) {
//     db[modelName].associate(db);
//   }
// });

// db.sequelize = sequelize;
// db.Sequelize = Sequelize;

// // Set model aliases for easy import
// db.Category = db.Category || db.category;
// db.Subcategory = db.Subcategory || db.subcategory;
// db.RateMaster = db.RateMaster || db.rate_master;
// db.Product = db.Product || db.product;
// db.Inventory = db.Inventory || db.inventory;
// db.Customer = db.Customer || db.customer;
// db.Vendor = db.Vendor || db.vendor;
// db.Sale = db.Sale || db.sale;
// db.SaleItems = db.SaleItems || db.sale_items;
// db.ExchangeProduct = db.ExchangeProduct || db.exchange_product;
// db.Purchase = db.Purchase || db.purchase;
// db.PurchaseItem = db.PurchaseItem || db.purchase_item;
// db.FinanceTransaction = db.FinanceTransaction || db.finance_transaction;
// db.CreditLedger = db.CreditLedger || db.credit_ledger;
// db.RoleMaster = db.RoleMaster || db.role_master;
// db.EmployeeMaster = db.EmployeeMaster || db.employee_master;
// db.Store = db.Store || db.store;
// db.Estimate = db.Estimate || db.estimate;
// db.EstimateItem = db.EstimateItem || db.estimate_items;

// module.exports = db;



'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const process = require('process');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

// First load all models
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// Log all loaded models for debugging
console.log('Loaded models:', Object.keys(db).filter(key => key !== 'sequelize' && key !== 'Sequelize'));

// Then set up associations
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    try {
      db[modelName].associate(db);
      console.log(`Successfully associated model: ${modelName}`);
    } catch (error) {
      console.error(`Error associating model ${modelName}:`, error.message);
    }
  }
});

// Set database and Sequelize in the db object
db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Set standardized model names (convert between PascalCase and snake_case)
// Make sure these references are correct and consistent with your model definitions
db.Category = db.Category || db.category;
db.Subcategory = db.Subcategory || db.subcategory;
db.RateMaster = db.RateMaster || db.rate_master;
db.Product = db.Product || db.product;
db.Inventory = db.Inventory || db.inventory;
db.Customer = db.Customer || db.customer;
db.Vendor = db.Vendor || db.vendor;
db.Sale = db.Sale || db.sale;
db.SaleItems = db.SaleItems || db.sale_items;
db.ExchangeProduct = db.ExchangeProduct || db.exchange_product;
db.Purchase = db.Purchase || db.purchase;
db.PurchaseItem = db.PurchaseItem || db.purchase_item;
db.FinanceTransaction = db.FinanceTransaction || db.finance_transaction;
db.CreditLedger = db.CreditLedger || db.credit_ledger;
db.RoleMaster = db.RoleMaster || db.role_master;
db.EmployeeMaster = db.EmployeeMaster || db.employee_master;
db.Store = db.Store || db.store;
db.Estimate = db.Estimate || db.estimate;
db.EstimateItem = db.EstimateItem || db.estimate_items;

module.exports = db;