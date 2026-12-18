// 'use strict';

// const { responseHandler, Logger } = require('../utils');
// const models = require('../models');
// const { Op } = require('sequelize');  
// const { Customer ,Store,RateMaster,Category,ExchangeProduct,EmployeeMaster,Inventory,InventorySettings} = require('../models');
// const { v4: uuidv4 } = require('uuid');
// const { sequelize } = require('../models');


// // Get model references, with fallbacks for each model
// const Sale = models.Sale || null;
// const SaleItems = models.SaleItems || null;
// const CreditLedger = models.CreditLedger || null;

// const getStoreNameById = async (req, res) => {
//   try {
//     const { store_id } = req.params;

//     // Validate store_id
//     if (!store_id || isNaN(parseInt(store_id))) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Valid store_id is required',
//         statusCode: 400,
//         error: 'Invalid store_id',
//       });
//     }

//     // Find store by store_id, ensuring it's not deleted
//     const store = await Store.findOne({
//       where: {
//         store_id: parseInt(store_id),
//         is_deleted: false,
//       },
//       attributes: ['store_name'], // Only fetch store_name
//     });

//     if (!store) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: `Store with ID ${store_id} not found`,
//         statusCode: 404,
//         error: 'Store not found',
//       });
//     }

//     Logger.info(`Retrieved store name for store_id: ${store_id}`);
//     return responseHandler(res, {
//       data: { store_name: store.store_name },
//       status: 'success',
//       message: 'Store name retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error retrieving store name for store_id: ${req.params.store_id}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };


// const createSaleWithItemsAndLedger = async (req, res) => {
//   try {
//     // Check if models are defined
//     if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'One or more required models are not defined in the system',
//         statusCode: 500,
//         error: 'Model configuration error',
//       });
//     }

//     // Start a new transaction
//     const transaction = await models.sequelize.transaction();

//     try {
//       const { sale, sale_items, exchange_products, created_by, updated_by } = req.body;

//       // Validate input data
//       if (!sale || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Sale and sale items are required',
//           statusCode: 400,
//           error: 'Invalid input',
//         });
//       }

//       // Enhanced validation for required sale fields with explicit store_id check
//       if (!sale.customer_id || !sale.employee_id || !sale.final_amount) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Missing required sale fields',
//           statusCode: 400,
//           error: 'Invalid sale data',
//         });
//       }

//       // Explicit validation for store_id
//       if (!sale.store_id || sale.store_id === '' || isNaN(parseInt(sale.store_id))) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Valid store_id is required',
//           statusCode: 400,
//           error: 'Missing or invalid store_id',
//         });
//       }

//       // Validate initial_payment for credit sales
//       if (sale.is_credit) {
//         if (sale.initial_payment === undefined || sale.initial_payment === null || isNaN(parseFloat(sale.initial_payment)) || parseFloat(sale.initial_payment) < 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Valid initial_payment is required for credit sales',
//             statusCode: 400,
//             error: 'Invalid initial_payment',
//           });
//         }
//       }

//       // Fetch inventory settings for the store
//       const inventorySettings = await InventorySettings.findOne({
//         where: { store_id: parseInt(sale.store_id), is_deleted: false },
//         transaction,
//       });

//       if (!inventorySettings) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Inventory settings not found for the specified store',
//           statusCode: 400,
//           error: 'Missing inventory settings',
//         });
//       }

//       // Validate inventory for each sale item
//       for (const item of sale_items) {
//         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Invalid product_id or quantity in sale items',
//             statusCode: 400,
//             error: 'Invalid sale item data',
//           });
//         }

//         // Determine sort order based on inventory_stock_type
//         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';

//         // Fetch inventory records for the product in the store
//         const inventoryRecords = await Inventory.findAll({
//           where: {
//             store_id: parseInt(sale.store_id),
//             product_id: item.product_id,
//             is_deleted: false,
//             available_quantity: { [models.Sequelize.Op.gt]: 0 },
//           },
//           order: [['created_at', sortOrder]],
//           transaction,
//         });

//         if (!inventoryRecords || inventoryRecords.length === 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: `No available inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
//             statusCode: 400,
//             error: 'Insufficient inventory',
//           });
//         }

//         let remainingQuantity = item.quantity;

//         // Check if total available quantity is sufficient
//         const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
//         if (totalAvailable < remainingQuantity) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
//             statusCode: 400,
//             error: 'Insufficient inventory',
//           });
//         }
//       }

//       // Generate a unique invoice_id
//       const invoiceId = sale.invoice_id || uuidv4();

//       // Prepare sale data with generated invoice_id and explicit store_id
//       const saleData = {
//         ...sale,
//         invoice_id: invoiceId,
//         store_id: parseInt(sale.store_id),
//         created_by,
//         updated_by,
//         created_at: new Date(),
//         updated_at: new Date(),
//       };

//       // Log the data before creation for debugging
//       console.log('Sale data before creation:', saleData);
//       Logger.info(`Attempting to create sale with data: ${JSON.stringify(saleData)}`);

//       // Step 1: Create the Sale record with explicit error handling
//       let saleRecord;
//       try {
//         saleRecord = await Sale.create(saleData, { transaction });
//         console.log(`Created sale with invoice_id: ${saleRecord.invoice_id}`);
//         Logger.info(`Created sale with invoice_id: ${saleRecord.invoice_id}`);
//       } catch (error) {
//         if (error.name === 'SequelizeUniqueConstraintError' && error.fields.invoice_id) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Failed to generate unique invoice ID. Please try again.',
//             statusCode: 500,
//             error: 'Invoice ID conflict',
//           });
//         }
//         if (error.message.includes("Field 'store_id' doesn't have a default value")) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Store ID is required but was not provided or invalid',
//             statusCode: 400,
//             error: 'Missing store_id',
//           });
//         }
//         throw error;
//       }

//       console.log(`Created a new sale record: ${JSON.stringify(saleRecord)}`);
//       Logger.info(`Created a new sale record: ${JSON.stringify(saleRecord)}`);

//       // Step 2: Create associated SaleItems and update inventory
//       const saleItems = sale_items.map((item) => ({
//         ...item,
//         sale_id: saleRecord.sale_id,
//         hsn_code: item.hsn_code || null,
//         created_by,
//         updated_by,
//         created_at: new Date(),
//         updated_at: new Date(),
//       }));

//       const saleItemRecords = await SaleItems.bulkCreate(saleItems, { transaction });

//       console.log(`Created ${saleItemRecords.length} sale items`);
//       Logger.info(`Created ${saleItemRecords.length} sale items`);

//       // Step 3: Update inventory for each sale item
//       for (const item of saleItems) {
//         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
//         const inventoryRecords = await Inventory.findAll({
//           where: {
//             store_id: saleRecord.store_id,
//             product_id: item.product_id,
//             is_deleted: false,
//             available_quantity: { [models.Sequelize.Op.gt]: 0 },
//           },
//           order: [['created_at', sortOrder]],
//           transaction,
//         });

//         let remainingQuantity = item.quantity;

//         for (const inventory of inventoryRecords) {
//           if (remainingQuantity <= 0) break;

//           const quantityToDeduct = Math.min(inventory.available_quantity, remainingQuantity);
//           inventory.available_quantity -= quantityToDeduct;
//           remainingQuantity -= quantityToDeduct;

//           await inventory.save({ transaction });
//           console.log(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//           Logger.info(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//         }

//         if (remainingQuantity > 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: `Failed to update inventory for product_id: ${item.product_id} due to insufficient stock`,
//             statusCode: 500,
//             error: 'Inventory update failed',
//           });
//         }
//       }

//       // Step 4: Create ExchangeProduct entries if provided
//       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
//         const exchangeProducts = exchange_products.map((item) => ({
//           ...item,
//           sale_id: saleRecord.sale_id,
//           store_id: saleRecord.store_id,
//           customer_id: saleRecord.customer_id,
//           created_by,
//           updated_by,
//           created_at: new Date(),
//           updated_at: new Date(),
//         }));

//         const exchangeProductRecords = await ExchangeProduct.bulkCreate(exchangeProducts, { transaction });

//         console.log(`Created ${exchangeProductRecords.length} exchange products`);
//         Logger.info(`Created ${exchangeProductRecords.length} exchange products`);
//       }

//       // Step 5: Create CreditLedger entry if sale is on credit
//       if (sale.is_credit) {
//         const paidAmount = parseFloat(sale.initial_payment) || 0;
//         console.log(`Creating credit ledger with initial_payment: ${paidAmount}`);
//         Logger.info(`Creating credit ledger with initial_payment: ${paidAmount}`);

//         const creditLedgerData = {
//           store_id: saleRecord.store_id,
//           reference_type: 'Sale',
//           reference_id: saleRecord.sale_id,
//           customer_id: saleRecord.customer_id,
//           vendor_id: null,
//           due_amount: saleRecord.final_amount,
//           paid_amount: paidAmount,
//           balance_amount: saleRecord.final_amount - paidAmount,
//           payment_date: new Date(),
//           created_by,
//           updated_by,
//           created_at: new Date(),
//           updated_at: new Date(),
//         };

//         const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });

//         console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
//         Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
//       }

//       // Commit the transaction
//       await transaction.commit();

//       // Fetch the created sale with associated sale items and exchange products for response
//       const finalSale = await Sale.findOne({
//         where: { sale_id: saleRecord.sale_id },
//         include: [
//           { model: SaleItems },
//           { model: ExchangeProduct },
//           { model: CreditLedger }, // Include CreditLedger for verification
//         ],
//       });

//       return responseHandler(res, {
//         data: finalSale,
//         status: 'success',
//         message: 'Sale, sale items, exchange products, credit ledger, and inventory updated successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       console.error(`Error creating sale with items, exchange products, and ledger: ${error.message}`);
//       Logger.error(`Error in transaction: ${error.message}`, { stack: error.stack });
//       await transaction.rollback();
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Internal server error',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     console.error(`Error creating sale with items, exchange products, and ledger: ${error.message}`);
//     Logger.error(`Error in overall function: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getNextInvoiceId = async (req, res) => {
//   try {
//     // Find the sale with the highest invoice number
//     const lastSale = await Sale.findOne({
//       order: [['sale_id', 'DESC']]
//     });

//     // Generate the next invoice number
//     let nextNumber = 1;
//     if (lastSale && lastSale.invoice_id) {
//       // Extract number from the last invoice_id (assuming format "Inv-XXXX")
//       const lastNumber = parseInt(lastSale.invoice_id.split('-')[1], 10);
//       if (!isNaN(lastNumber)) {
//         nextNumber = lastNumber + 1;
//       }
//     }

//     // Format with leading zeros to ensure 4 digits
//     const nextInvoiceId = `Inv-${String(nextNumber).padStart(4, '0')}`;

//     return res.status(200).json({
//       success: true,
//       data: {
//         next_invoice_id: nextInvoiceId
//       }
//     });
//   } catch (error) {
//     console.error('Error getting next invoice ID:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Failed to get next invoice ID',
//       error: error.message
//     });
//   }
// };

// const checkInventoryAvailability = async (req, res) => {
//   try {
//     // Fetch all non-deleted inventory settings
//     const inventorySettings = await InventorySettings.findAll({
//       where: {
//         is_deleted: false
//       },
//       attributes: ['store_id', 'inventory_stock_type']
//     });

//     if (!inventorySettings || inventorySettings.length === 0) {
//       return res.status(404).json({
//         status: 'error',
//         message: 'No inventory settings found.'
//       });
//     }

//     // Prepare response data
//     const responseData = [];

//     // Iterate through each store's inventory settings
//     for (const setting of inventorySettings) {
//       const store_id = setting.store_id;
//       const dateFunction = setting.inventory_stock_type === 1 ? 'MAX' : 'MIN';

//       // Raw query to get one inventory record per product_id
//       const inventories = await sequelize.query(`
//         SELECT i.inventory_id, i.store_id, i.product_id, i.available_quantity, i.created_at
//         FROM inventories i
//         INNER JOIN (
//           SELECT product_id, ${dateFunction}(created_at) as target_created_at
//           FROM inventories
//           WHERE store_id = :store_id
//             AND is_deleted = false
//             AND available_quantity > 0
//           GROUP BY product_id
//         ) sub
//         ON i.product_id = sub.product_id
//         AND i.created_at = sub.target_created_at
//         WHERE i.store_id = :store_id
//           AND i.is_deleted = false
//           AND i.available_quantity > 0
//         ORDER BY i.product_id ASC
//       `, {
//         replacements: { store_id },
//         type: sequelize.QueryTypes.SELECT
//       });

//       // Add store data to response
//       responseData.push({
//         store_id,
//         inventory_stock_type: setting.inventory_stock_type,
//         inventory_records: inventories.map(inventory => ({
//           inventory_id: inventory.inventory_id,
//           product_id: inventory.product_id,
//           available_quantity: inventory.available_quantity,
//           created_at: inventory.created_at
//         }))
//       });
//     }

//     // Return success response with filtered inventory data
//     return res.status(200).json({
//       status: 'success',
//       message: 'Inventory data retrieved successfully.',
//       data: responseData
//     });

//   } catch (error) {
//     console.error('Error checking inventory availability:', error);
//     return res.status(500).json({
//       status: 'error',
//       message: 'An error occurred while retrieving inventory data.'
//     });
//   }
// };





// const getAllRateMasters = async (req, res) => {
//   try {
//     // Fetch the latest rate for each category
//     let rates = await RateMaster.findAll({
//       where: {
//         is_deleted: false,
//       },
//       include: [
//         {
//           model: Category,
//           attributes: ['category_id', 'category_name'],
//         },
//       ],
//       attributes: [
//         'rate_id',
//         'category_id',
//         'rate_per_gram',
//         'rate_date',
//         'created_at',
//       ],
//       subQuery: false,
//       group: [
//         'RateMaster.category_id',
//         'RateMaster.rate_id',
//         'RateMaster.rate_per_gram',
//         'RateMaster.rate_date',
//         'RateMaster.created_at',
//         'Category.category_id',
//         'Category.category_name',
//       ],
//       having: sequelize.literal(`(rate_date, created_at) = (
//         SELECT MAX(rm2.rate_date), MAX(rm2.created_at)
//         FROM rate_masters rm2
//         WHERE rm2.category_id = RateMaster.category_id
//         AND rm2.is_deleted = false
//         AND rm2.rate_date = (
//           SELECT MAX(rm3.rate_date)
//           FROM rate_masters rm3
//           WHERE rm3.category_id = RateMaster.category_id
//           AND rm3.is_deleted = false
//         )
//       )`),
//       order: [['category_id', 'ASC']],
//     });

//     // Format response
//     const formattedRates = rates.map((rate) => ({
//       rate_id: rate.rate_id,
//       category_id: rate.category_id,
//       category_name: rate.Category ? rate.Category.category_name : null,
//       rate_per_gram: parseFloat(rate.rate_per_gram),
//       rate_date: rate.rate_date,
//       created_at: rate.created_at,
//     }));

//     // Handle case where no rates are found
//     if (!formattedRates.length) {
//       return res.status(200).json({
//         success: true,
//         data: [],
//         message: 'No rates found for any category',
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: formattedRates,
//       message: 'Latest rates fetched successfully for all categories',
//     });
//   } catch (error) {
//     console.error('Error fetching rates:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//     });
//   }
// };

// const updateSaleWithItemsAndLedger = async (req, res) => {
//   try {
//     // Check if models are defined
//     if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'One or more required models are not defined in the system',
//         statusCode: 500,
//         error: 'Model configuration error',
//       });
//     }

//     console.log('Received params:', req.params);
//     console.log('Received request body:', JSON.stringify(req.body, null, 2));
//     Logger.info(`Received update request with params: ${JSON.stringify(req.params)} and body: ${JSON.stringify(req.body)}`);

//     // Start a new transaction
//     const transaction = await models.sequelize.transaction();

//     try {
//       const { id } = req.params;
//       const parsed_sale_id = parseInt(id, 10);
//       if (isNaN(parsed_sale_id)) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Invalid sale ID',
//           statusCode: 400,
//           error: 'Sale ID must be a number',
//         });
//       }

//       const { sale, sale_items, exchange_products, credit_ledger, created_by, updated_by } = req.body;

//       // Validate input
//       if (!parsed_sale_id || !sale || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Sale ID, sale, and sale items are required',
//           statusCode: 400,
//           error: 'Invalid input',
//         });
//       }

//       // Enhanced validation for required sale fields
//       if (!sale.customer_id || !sale.employee_id || !sale.final_amount) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Missing required sale fields',
//           statusCode: 400,
//           error: 'Invalid sale data',
//         });
//       }

//       // Explicit validation for store_id
//       if (!sale.store_id || sale.store_id === '' || isNaN(parseInt(sale.store_id))) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Valid store_id is required',
//           statusCode: 400,
//           error: 'Missing or invalid store_id',
//         });
//       }

//       // Validate created_by and updated_by
//       if (!created_by || !updated_by) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Created_by and updated_by are required',
//           statusCode: 400,
//           error: 'Invalid input',
//         });
//       }

//       // Validate exchange_products if provided
//       if (exchange_products && (!Array.isArray(exchange_products))) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Exchange products must be an array',
//           statusCode: 400,
//           error: 'Invalid exchange products data',
//         });
//       }

//       // Validate credit_ledger if is_credit is true
//       if (sale.is_credit && (!credit_ledger || !credit_ledger.store_id || !credit_ledger.customer_id || !credit_ledger.due_amount)) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Credit ledger data is required when sale is on credit',
//           statusCode: 400,
//           error: 'Invalid credit ledger data',
//         });
//       }

//       // Fetch inventory settings for the store
//       const inventorySettings = await InventorySettings.findOne({
//         where: { store_id: parseInt(sale.store_id), is_deleted: false },
//         transaction,
//       });

//       if (!inventorySettings) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Inventory settings not found for the specified store',
//           statusCode: 400,
//           error: 'Missing inventory settings',
//         });
//       }

//       // Step 1: Find and update the Sale record
//       const existingSale = await Sale.findByPk(parsed_sale_id, { transaction });
//       if (!existingSale) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Sale not found',
//           statusCode: 404,
//           error: 'Sale not found',
//         });
//       }

//       try {
//         await existingSale.update(
//           {
//             ...sale,
//             store_id: parseInt(sale.store_id),
//             created_by,
//             updated_by,
//             updated_at: new Date(),
//           },
//           { transaction }
//         );
//         console.log(`Updated sale record: ${JSON.stringify(existingSale)}`);
//         Logger.info(`Updated sale record: ${JSON.stringify(existingSale)}`);
//       } catch (error) {
//         if (error.message.includes("Field 'store_id' doesn't have a default value")) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Store ID is required but was not provided or invalid',
//             statusCode: 400,
//             error: 'Missing store_id',
//           });
//         }
//         throw error;
//       }

//       // Step 2: Fetch existing sale items to restore inventory
//       const existingSaleItems = await SaleItems.findAll({
//         where: { sale_id: parsed_sale_id },
//         transaction,
//       });

//       // Step 3: Handle inventory changes and update sale items
//       for (const item of sale_items) {
//         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Invalid product_id or quantity in sale items',
//             statusCode: 400,
//             error: 'Invalid sale item data',
//           });
//         }

//         // Find the existing item to compare quantities
//         const existingItem = existingSaleItems.find(existingItem => existingItem.product_id === item.product_id);

//         if (existingItem) {
//           // Calculate the difference in quantity
//           const quantityDifference = item.quantity - existingItem.quantity;

//           if (quantityDifference !== 0) {
//             // Fetch inventory records for the product in the store
//             const inventoryRecords = await Inventory.findAll({
//               where: {
//                 store_id: parseInt(sale.store_id),
//                 product_id: item.product_id,
//                 is_deleted: false,
//               },
//               order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
//               transaction,
//             });

//             if (quantityDifference > 0) {
//               // Need to deduct more inventory
//               const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
//               if (totalAvailable < quantityDifference) {
//                 await transaction.rollback();
//                 return responseHandler(res, {
//                   data: null,
//                   status: 'error',
//                   message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
//                   statusCode: 400,
//                   error: 'Insufficient inventory',
//                 });
//               }

//               let remainingToDeduct = quantityDifference;
//               for (const inventory of inventoryRecords) {
//                 if (remainingToDeduct <= 0) break;

//                 const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
//                 inventory.available_quantity -= quantityToDeduct;
//                 remainingToDeduct -= quantityToDeduct;

//                 await inventory.save({ transaction });
//                 console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//                 Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//               }
//             } else {
//               // Need to restore inventory
//               const quantityToRestore = Math.abs(quantityDifference); // Positive value of the difference
//               let remainingToRestore = quantityToRestore;

//               // Try to find an existing inventory record to restore to
//               let targetInventory = inventoryRecords.find(record => record.available_quantity >= 0);

//               if (!targetInventory) {
//                 // If no suitable inventory record exists, create a new one
//                 targetInventory = await Inventory.create(
//                   {
//                     store_id: parseInt(sale.store_id),
//                     product_id: item.product_id,
//                     available_quantity: 0,
//                     created_by,
//                     updated_by,
//                     created_at: new Date(),
//                     updated_at: new Date(),
//                   },
//                   { transaction }
//                 );
//                 console.log(`Created new inventory record for product_id: ${item.product_id}, inventory_id: ${targetInventory.inventory_id}`);
//                 Logger.info(`Created new inventory record for product_id: ${item.product_id}, inventory_id: ${targetInventory.inventory_id}`);
//               }

//               // Restore the quantity to the target inventory
//               targetInventory.available_quantity += remainingToRestore;
//               await targetInventory.save({ transaction });
//               console.log(`Restored ${remainingToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}`);
//               Logger.info(`Restored ${remainingToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}`);
//             }
//           }
//         } else {
//           // New item, need to deduct full quantity
//           const inventoryRecords = await Inventory.findAll({
//             where: {
//               store_id: parseInt(sale.storeipy_id),
//               product_id: item.product_id,
//               is_deleted: false,
//               available_quantity: { [models.Sequelize.Op.gt]: 0 },
//             },
//             order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
//             transaction,
//           });

//           const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
//           if (totalAvailable < item.quantity) {
//             await transaction.rollback();
//             return responseHandler(res, {
//               data: null,
//               status: 'error',
//               message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
//               statusCode: 400,
//               error: 'Insufficient inventory',
//             });
//           }

//           let remainingToDeduct = item.quantity;
//           for (const inventory of inventoryRecords) {
//             if (remainingToDeduct <= 0) break;

//             const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
//             inventory.available_quantity -= quantityToDeduct;
//             remainingToDeduct -= quantityToDeduct;

//             await inventory.save({ transaction });
//             console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//             Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//           }
//         }
//       }

//       // Step 4: Update SaleItem records
//       await SaleItems.destroy({
//         where: { sale_id: parsed_sale_id },
//         transaction,
//       });

//       for (const item of sale_items) {
//         await SaleItems.create(
//           {
//             sale_id: parsed_sale_id,
//             ...item,
//             created_by,
//             updated_by,
//             created_at: new Date(),
//             updated_at: new Date(),
//           },
//           { transaction }
//         );
//       }

//       // Step 5: Handle ExchangeProduct entries
//       const updatedExchangeProductIds = [];
//       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
//         for (const item of exchange_products) {
//           const exchangeProductData = {
//             ...item,
//             sale_id: parsed_sale_id,
//             store_id: parseInt(sale.store_id),
//             customer_id: sale.customer_id,
//             created_by,
//             updated_by,
//             updated_at: new Date(),
//           };

//           if (item.exchange_id) {
//             // Update existing exchange product
//             const existingExchangeProduct = await ExchangeProduct.findOne({
//               where: {
//                 exchange_id: item.exchange_id,
//                 sale_id: parsed_sale_id,
//               },
//               transaction,
//             });

//             if (!existingExchangeProduct) {
//               await transaction.rollback();
//               return responseHandler(res, {
//                 data: null,
//                 status: 'error',
//                 message: `Exchange product with ID ${item.exchange_id} not found for sale ID ${parsed_sale_id}`,
//                 statusCode: 404,
//                 error: 'Exchange product not found',
//               });
//             }

//             await existingExchangeProduct.update(exchangeProductData, { transaction });
//             updatedExchangeProductIds.push(item.exchange_id);
//             console.log(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
//             Logger.info(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
//           } else {
//             // Create new exchange product
//             exchangeProductData.created_at = new Date();
//             const newExchangeProduct = await ExchangeProduct.create(exchangeProductData, { transaction });
//             updatedExchangeProductIds.push(newExchangeProduct.exchange_id);
//             console.log(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
//             Logger.info(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
//           }
//         }
//       }

//       // Delete ExchangeProducts not included in the request
//       await ExchangeProduct.destroy({
//         where: {
//           sale_id: parsed_sale_id,
//           exchange_id: { [Op.notIn]: updatedExchangeProductIds },
//         },
//         transaction,
//       });
//       console.log(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);
//       Logger.info(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);

//       // Step 6: Handle CreditLedger entry
//       if (sale.is_credit) {
//         const creditLedgerData = {
//           store_id: credit_ledger.store_id,
//           reference_type: 'Sale',
//           reference_id: parsed_sale_id,
//           customer_id: credit_ledger.customer_id,
//           vendor_id: null,
//           due_amount: credit_ledger.due_amount,
//           paid_amount: credit_ledger.paid_amount || 0,
//           balance_amount: credit_ledger.balance_amount || credit_ledger.due_amount - (credit_ledger.paid_amount || 0),
//           payment_date: credit_ledger.payment_date || new Date(),
//           created_by,
//           updated_by,
//           updated_at: new Date(),
//         };

//         const existingCreditLedger = await CreditLedger.findOne({
//           where: {
//             reference_type: 'Sale',
//             reference_id: parsed_sale_id,
//           },
//           transaction,
//         });

//         if (existingCreditLedger) {
//           await existingCreditLedger.update(creditLedgerData, { transaction });
//           console.log(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
//           Logger.info(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
//         } else {
//           creditLedgerData.created_at = new Date();
//           const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });
//           console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
//           Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
//         }
//       } else {
//         await CreditLedger.destroy({
//           where: {
//             reference_type: 'Sale',
//             reference_id: parsed_sale_id,
//           },
//           transaction,
//         });
//         console.log(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
//         Logger.info(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
//       }

//       // Commit the transaction
//       await transaction.commit();

//       // Fetch the updated sale with associated sale items and exchange products for response
//       const updatedSale = await Sale.findOne({
//         where: { sale_id: parsed_sale_id },
//         include: [
//           { model: SaleItems },
//           { model: ExchangeProduct },
//         ],
//       });

//       return responseHandler(res, {
//         data: updatedSale,
//         status: 'success',
//         message: 'Sale, sale items, exchange products, credit ledger, and inventory updated successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
//       Logger.error(`Error in transaction: ${error.message}`, { stack: error.stack });
//       await transaction.rollback();
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Internal server error',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
//     Logger.error(`Error in overall function: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// // const updateSaleWithItemsAndLedger = async (req, res) => {
// //   try {
// //     // Check if models are defined
// //     if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'One or more required models are not defined in the system',
// //         statusCode: 500,
// //         error: 'Model configuration error',
// //       });
// //     }

// //     console.log('Received params:', req.params);
// //     console.log('Received request body:', JSON.stringify(req.body, null, 2));
// //     Logger.info(`Received update request with params: ${JSON.stringify(req.params)} and body: ${JSON.stringify(req.body)}`);

// //     // Start a new transaction
// //     const transaction = await models.sequelize.transaction();

// //     try {
// //       const { id } = req.params;
// //       const parsed_sale_id = parseInt(id, 10);
// //       if (isNaN(parsed_sale_id)) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Invalid sale ID',
// //           statusCode: 400,
// //           error: 'Sale ID must be a number',
// //         });
// //       }

// //       const { sale, sale_items, exchange_products, credit_ledger, created_by, updated_by } = req.body;

// //       // Validate input
// //       if (!parsed_sale_id || !sale || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Sale ID, sale, and sale items are required',
// //           statusCode: 400,
// //           error: 'Invalid input',
// //         });
// //       }

// //       // Enhanced validation for required sale fields
// //       if (!sale.customer_id || !sale.employee_id || !sale.final_amount) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Missing required sale fields',
// //           statusCode: 400,
// //           error: 'Invalid sale data',
// //         });
// //       }

// //       // Explicit validation for store_id
// //       if (!sale.store_id || sale.store_id === '' || isNaN(parseInt(sale.store_id))) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Valid store_id is required',
// //           statusCode: 400,
// //           error: 'Missing or invalid store_id',
// //         });
// //       }

// //       // Validate created_by and updated_by
// //       if (!created_by || !updated_by) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Created_by and updated_by are required',
// //           statusCode: 400,
// //           error: 'Invalid input',
// //         });
// //       }

// //       // Validate exchange_products if provided
// //       if (exchange_products && (!Array.isArray(exchange_products))) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Exchange products must be an array',
// //           statusCode: 400,
// //           error: 'Invalid exchange products data',
// //         });
// //       }

// //       // Validate credit_ledger if is_credit is true
// //       if (sale.is_credit && (!credit_ledger || !credit_ledger.store_id || !credit_ledger.customer_id || !credit_ledger.due_amount)) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Credit ledger data is required when sale is on credit',
// //           statusCode: 400,
// //           error: 'Invalid credit ledger data',
// //         });
// //       }

// //       // Fetch inventory settings for the store
// //       const inventorySettings = await InventorySettings.findOne({
// //         where: { store_id: parseInt(sale.store_id), is_deleted: false },
// //         transaction,
// //       });

// //       if (!inventorySettings) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Inventory settings not found for the specified store',
// //           statusCode: 400,
// //           error: 'Missing inventory settings',
// //         });
// //       }

// //       // Step 1: Find and update the Sale record
// //       const existingSale = await Sale.findByPk(parsed_sale_id, { transaction });
// //       if (!existingSale) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Sale not found',
// //           statusCode: 404,
// //           error: 'Sale not found',
// //         });
// //       }

// //       try {
// //         await existingSale.update(
// //           {
// //             ...sale,
// //             store_id: parseInt(sale.store_id),
// //             created_by,
// //             updated_by,
// //             updated_at: new Date(),
// //           },
// //           { transaction }
// //         );
// //         console.log(`Updated sale record: ${JSON.stringify(existingSale)}`);
// //         Logger.info(`Updated sale record: ${JSON.stringify(existingSale)}`);
// //       } catch (error) {
// //         if (error.message.includes("Field 'store_id' doesn't have a default value")) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Store ID is required but was not provided or invalid',
// //             statusCode: 400,
// //             error: 'Missing store_id',
// //           });
// //         }
// //         throw error;
// //       }

// //       // Step 2: Fetch existing sale items to restore inventory
// //       const existingSaleItems = await SaleItems.findAll({
// //         where: { sale_id: parsed_sale_id },
// //         transaction,
// //       });

// //       // Step 3: Handle inventory changes and update sale items
// //       for (const item of sale_items) {
// //         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Invalid product_id or quantity in sale items',
// //             statusCode: 400,
// //             error: 'Invalid sale item data',
// //           });
// //         }

// //         // Find the existing item to compare quantities
// //         const existingItem = existingSaleItems.find(existingItem => existingItem.product_id === item.product_id);

// //         if (existingItem) {
// //           // Calculate the difference in quantity
// //           const quantityDifference = item.quantity - existingItem.quantity;

// //           if (quantityDifference !== 0) {
// //             const inventoryRecords = await Inventory.findAll({
// //               where: {
// //                 store_id: parseInt(sale.store_id),
// //                 product_id: item.product_id,
// //                 is_deleted: false,
// //                 available_quantity: { [models.Sequelize.Op.gt]: 0 },
// //               },
// //               order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
// //               transaction,
// //             });

// //             if (quantityDifference > 0) {
// //               // Need to deduct more inventory
// //               const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
// //               if (totalAvailable < quantityDifference) {
// //                 await transaction.rollback();
// //                 return responseHandler(res, {
// //                   data: null,
// //                   status: 'error',
// //                   message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
// //                   statusCode: 400,
// //                   error: 'Insufficient inventory',
// //                 });
// //               }

// //               let remainingToDeduct = quantityDifference;
// //               for (const inventory of inventoryRecords) {
// //                 if (remainingToDeduct <= 0) break;

// //                 const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
// //                 inventory.available_quantity -= quantityToDeduct;
// //                 remainingToDeduct -= quantityToDeduct;

// //                 await inventory.save({ transaction });
// //                 console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //                 Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //               }
// //             } else {
// //               // Need to restore inventory - calculate the exact amount to restore
// //               const quantityToRestore = existingItem.quantity - item.quantity; // This is the actual difference
// //               const targetInventory = inventoryRecords[0]; // First record after sorting
// //               if (targetInventory) {
// //                 targetInventory.available_quantity += quantityToRestore;
// //                 await targetInventory.save({ transaction });
// //                 console.log(`Restored ${quantityToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}`);
// //                 Logger.info(`Restored ${quantityToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}`);
// //               }
// //             }
// //           }
// //         } else {
// //           // New item, need to deduct full quantity
// //           const inventoryRecords = await Inventory.findAll({
// //             where: {
// //               store_id: parseInt(sale.store_id),
// //               product_id: item.product_id,
// //               is_deleted: false,
// //               available_quantity: { [models.Sequelize.Op.gt]: 0 },
// //             },
// //             order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
// //             transaction,
// //           });

// //           const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
// //           if (totalAvailable < item.quantity) {
// //             await transaction.rollback();
// //             return responseHandler(res, {
// //               data: null,
// //               status: 'error',
// //               message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
// //               statusCode: 400,
// //               error: 'Insufficient inventory',
// //             });
// //           }

// //           let remainingToDeduct = item.quantity;
// //           for (const inventory of inventoryRecords) {
// //             if (remainingToDeduct <= 0) break;

// //             const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
// //             inventory.available_quantity -= quantityToDeduct;
// //             remainingToDeduct -= quantityToDeduct;

// //             await inventory.save({ transaction });
// //             console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //             Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //           }
// //         }
// //       }

// //       // Step 4: Update SaleItem records
// //       await SaleItems.destroy({
// //         where: { sale_id: parsed_sale_id },
// //         transaction,
// //       });

// //       for (const item of sale_items) {
// //         await SaleItems.create(
// //           {
// //             sale_id: parsed_sale_id,
// //             ...item,
// //             created_by,
// //             updated_by,
// //             created_at: new Date(),
// //             updated_at: new Date(),
// //           },
// //           { transaction }
// //         );
// //       }

// //       // Step 5: Handle ExchangeProduct entries
// //       const updatedExchangeProductIds = [];
// //       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
// //         for (const item of exchange_products) {
// //           const exchangeProductData = {
// //             ...item,
// //             sale_id: parsed_sale_id,
// //             store_id: parseInt(sale.store_id),
// //             customer_id: sale.customer_id,
// //             created_by,
// //             updated_by,
// //             updated_at: new Date(),
// //           };

// //           if (item.exchange_id) {
// //             // Update existing exchange product
// //             const existingExchangeProduct = await ExchangeProduct.findOne({
// //               where: {
// //                 exchange_id: item.exchange_id,
// //                 sale_id: parsed_sale_id,
// //               },
// //               transaction,
// //             });

// //             if (!existingExchangeProduct) {
// //               await transaction.rollback();
// //               return responseHandler(res, {
// //                 data: null,
// //                 status: 'error',
// //                 message: `Exchange product with ID ${item.exchange_id} not found for sale ID ${parsed_sale_id}`,
// //                 statusCode: 404,
// //                 error: 'Exchange product not found',
// //               });
// //             }

// //             await existingExchangeProduct.update(exchangeProductData, { transaction });
// //             updatedExchangeProductIds.push(item.exchange_id);
// //             console.log(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
// //             Logger.info(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
// //           } else {
// //             // Create new exchange product
// //             exchangeProductData.created_at = new Date();
// //             const newExchangeProduct = await ExchangeProduct.create(exchangeProductData, { transaction });
// //             updatedExchangeProductIds.push(newExchangeProduct.exchange_id);
// //             console.log(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
// //             Logger.info(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
// //           }
// //         }
// //       }

// //       // Delete ExchangeProducts not included in the request
// //       await ExchangeProduct.destroy({
// //         where: {
// //           sale_id: parsed_sale_id,
// //           exchange_id: { [Op.notIn]: updatedExchangeProductIds },
// //         },
// //         transaction,
// //       });
// //       console.log(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);
// //       Logger.info(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);

// //       // Step 6: Handle CreditLedger entry
// //       if (sale.is_credit) {
// //         const creditLedgerData = {
// //           store_id: credit_ledger.store_id,
// //           reference_type: 'Sale',
// //           reference_id: parsed_sale_id,
// //           customer_id: credit_ledger.customer_id,
// //           vendor_id: null,
// //           due_amount: credit_ledger.due_amount,
// //           paid_amount: credit_ledger.paid_amount || 0,
// //           balance_amount: credit_ledger.balance_amount || credit_ledger.due_amount - (credit_ledger.paid_amount || 0),
// //           payment_date: credit_ledger.payment_date || new Date(),
// //           created_by,
// //           updated_by,
// //           updated_at: new Date(),
// //         };

// //         const existingCreditLedger = await CreditLedger.findOne({
// //           where: {
// //             reference_type: 'Sale',
// //             reference_id: parsed_sale_id,
// //           },
// //           transaction,
// //         });

// //         if (existingCreditLedger) {
// //           await existingCreditLedger.update(creditLedgerData, { transaction });
// //           console.log(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
// //           Logger.info(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
// //         } else {
// //           creditLedgerData.created_at = new Date();
// //           const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });
// //           console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
// //           Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
// //         }
// //       } else {
// //         await CreditLedger.destroy({
// //           where: {
// //             reference_type: 'Sale',
// //             reference_id: parsed_sale_id,
// //           },
// //           transaction,
// //         });
// //         console.log(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
// //         Logger.info(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
// //       }

// //       // Commit the transaction
// //       await transaction.commit();

// //       // Fetch the updated sale with associated sale items and exchange products for response
// //       const updatedSale = await Sale.findOne({
// //         where: { sale_id: parsed_sale_id },
// //         include: [
// //           { model: SaleItems },
// //           { model: ExchangeProduct },
// //         ],
// //       });

// //       return responseHandler(res, {
// //         data: updatedSale,
// //         status: 'success',
// //         message: 'Sale, sale items, exchange products, credit ledger, and inventory updated successfully',
// //         statusCode: 200,
// //         error: null,
// //       });
// //     } catch (error) {
// //       console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
// //       Logger.error(`Error in transaction: ${error.message}`, { stack: error.stack });
// //       await transaction.rollback();
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Internal server error',
// //         statusCode: 500,
// //         error: error.message,
// //       });
// //     }
// //   } catch (error) {
// //     console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
// //     Logger.error(`Error in overall function: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };




// const getAllSalesWithCustomers = async (req, res) => {
//   try {
//     const sales = await Sale.findAll({
//       include: [
//         {
//           model: Customer,
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state']
//         }
//       ],
//       order: [['sale_date', 'DESC']]
//     });

//     if (!sales || sales.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'No sales records found'
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       count: sales.length,
//       data: sales
//     });
//   } catch (error) {
//     console.error('Error fetching sales with customers:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message
//     });
//   }
// };

// const getSaleWithCustomerById = async (req, res) => {
//   try {
//     const saleId = req.params.id;

//     const sale = await Sale.findOne({
//       where: {
//         sale_id: saleId
//       },
//       include: [
//         {
//           model: Customer,
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state']
//         }
//       ]
//     });

//     if (!sale) {
//       return res.status(404).json({
//         success: false,
//         message: `No sale found with ID: ${saleId}`
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: sale
//     });
//   } catch (error) {
//     console.error(`Error fetching sale with ID ${req.params.id}:`, error);
//     return res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message
//     });
//   }
// };

// const getSaleById = async (req, res) => {
//   try {
//     // Check if models are defined
//     if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !Customer) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'One or more required models are not defined in the system',
//         statusCode: 500,
//         error: 'Model configuration error',
//       });
//     }

//     // Extract sale_id from request parameters
//     const { sale_id } = req.params;

//     // Validate sale_id
//     if (!sale_id || isNaN(parseInt(sale_id))) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Valid sale_id is required',
//         statusCode: 400,
//         error: 'Invalid sale_id',
//       });
//     }

//     // Fetch the sale with associated data, including Customer
//     const sale = await Sale.findOne({
//       where: { sale_id: parseInt(sale_id) },
//       include: [
//         { model: SaleItems, as: 'SaleItems' }, // Include SaleItems
//         { model: ExchangeProduct, as: 'ExchangeProducts' }, // Include ExchangeProducts
//         { 
//           model: CreditLedger, 
//           as: 'CreditLedgers', 
//           where: { reference_type: 'Sale' }, // Ensure only sale-related ledger entries
//           required: false // Make CreditLedger optional
//         },
//         { 
//           model: Customer, 
//           as: 'Customer', // Include Customer details
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'] // Select specific fields
//         }
//       ]
//     });

//     // Check if sale exists
//     if (!sale) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Sale not found',
//         statusCode: 404,
//         error: 'Sale not found',
//       });
//     }

//     console.log(`Fetched sale with sale_id: ${sale.sale_id}`);
//     Logger.info(`Fetched sale with sale_id: ${sale.sale_id}`);

//     return responseHandler(res, {
//       data: sale,
//       status: 'success',
//       message: 'Sale and associated data retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     console.error(`Error fetching sale by ID: ${error.message}`);
//     Logger.error(`Error fetching sale by ID: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };


// const deleteSaleWithItemsAndLedger = async (req, res) => {
//   try {
//     if (!Sale || !SaleItems || !CreditLedger) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'One or more required models are not defined in the system',
//         statusCode: 500,
//         error: 'Model configuration error',
//       });
//     }

//     const transaction = await models.sequelize.transaction();

//     try {
//       const { id } = req.params;
//       const parsed_sale_id = parseInt(id, 10);

//       if (isNaN(parsed_sale_id)) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Invalid sale ID',
//           statusCode: 400,
//           error: 'Sale ID must be a number',
//         });
//       }

//       // Step 1: Find the Sale record
//       const sale = await Sale.findByPk(parsed_sale_id, { transaction });
//       if (!sale) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Sale not found',
//           statusCode: 404,
//           error: 'Sale not found',
//         });
//       }

//       // Step 2: Delete associated CreditLedger entry
//       await CreditLedger.destroy({
//         where: {
//           reference_type: 'Sale',
//           reference_id: parsed_sale_id
//         },
//         transaction
//       });

//       // Step 3: Delete associated SaleItems
//       await SaleItems.destroy({
//         where: { sale_id: parsed_sale_id },
//         transaction
//       });

//       // Step 4: Delete the Sale record
//       await sale.destroy({ transaction });

//       // Commit transaction
//       await transaction.commit();

//       return responseHandler(res, {
//         data: { sale_id: parsed_sale_id },
//         status: 'success',
//         message: 'Sale, sale items, and credit ledger deleted successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       await transaction.rollback();
//       console.error(`Transaction error: ${error.message}`);
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Internal server error',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     console.error(`Outer error: ${error.message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const permanentlyDeleteSaleWithItemsAndLedger = async (req, res) => {
//   try {
//     if (!Sale || !SaleItems || !CreditLedger) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'One or more required models are not defined in the system',
//         statusCode: 500,
//         error: 'Model configuration error',
//       });
//     }

//     const transaction = await models.sequelize.transaction();

//     try {
//       const { id } = req.params;
//       const parsed_sale_id = parseInt(id, 10);

//       if (isNaN(parsed_sale_id)) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Invalid sale ID',
//           statusCode: 400,
//           error: 'Sale ID must be a number',
//         });
//       }

//       // Step 1: Find the Sale record
//       const sale = await Sale.findByPk(parsed_sale_id, { transaction });
//       if (!sale) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Sale not found',
//           statusCode: 404,
//           error: 'Sale not found',
//         });
//       }

//       // Step 2: Delete associated CreditLedger entry
//       await CreditLedger.destroy({
//         where: {
//           reference_type: 'Sale',
//           reference_id: parsed_sale_id
//         },
//         transaction
//       });

//       console.log(`Permanently deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
//       Logger.info(`Permanently deleted credit ledger entry for sale_id: ${parsed_sale_id}`);

//       // Step 3: Delete associated SaleItems
//       await SaleItems.destroy({
//         where: { sale_id: parsed_sale_id },
//         transaction
//       });

//       console.log(`Permanently deleted sale items for sale_id: ${parsed_sale_id}`);
//       Logger.info(`Permanently deleted sale items for sale_id: ${parsed_sale_id}`);

//       // Step 4: Delete the Sale record
//       await sale.destroy({ transaction });

//       console.log(`Permanently deleted sale record: ${parsed_sale_id}`);
//       Logger.info(`Permanently deleted sale record: ${parsed_sale_id}`);

//       // Commit the transaction
//       await transaction.commit();

//       return responseHandler(res, {
//         data: { sale_id: parsed_sale_id },
//         status: 'success',
//         message: 'Sale, sale items, and credit ledger permanently deleted successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       console.error(`Error permanently deleting sale with items and ledger: ${error.message}`);
//       await transaction.rollback();
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Internal server error',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     console.error(`Error permanently deleting sale with items and ledger: ${error.message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const searchCustomersByPhone = async (req, res) => {
//   try {
//     const { phone } = req.query;

//     if (!phone || phone.length < 2) {
//       return responseHandler(res, {
//         data: [],
//         status: 'success',
//         message: 'Please enter at least 2 digits to search',
//         statusCode: 200,
//         error: null,
//       });
//     }

//     const customers = await Customer.findAll({
//       where: {
//         phone: {
//           [Op.like]: `%${phone}%`
//         }
//       },
//       attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
//       limit: 10,
//       order: [['name', 'ASC']]
//     });

//     return responseHandler(res, {
//       data: customers,
//       status: 'success',
//       message: `Found ${customers.length} customers`,
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     console.error(`Error searching customers: ${error.message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Failed to search customers',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// module.exports = {
//   createSaleWithItemsAndLedger,
//   updateSaleWithItemsAndLedger,
//   getAllSalesWithCustomers,
//   getNextInvoiceId,
//   getSaleWithCustomerById,
//   getSaleById,
//   deleteSaleWithItemsAndLedger,
//   permanentlyDeleteSaleWithItemsAndLedger,
//   searchCustomersByPhone,
//   getAllRateMasters,
//   getStoreNameById,
//   checkInventoryAvailability
// };


'use strict';

const { responseHandler, Logger } = require('../utils');
const models = require('../models');
const { Op } = require('sequelize');
const { Customer, Store, RateMaster, Category, ExchangeProduct, EmployeeMaster, Inventory, InventorySettings, Product } = require('../models');
const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../models');
const { claimPieces, releasePieces } = require('../utils/pieces');
const { gate: approvalGate } = require('../utils/approvals');


// Get model references, with fallbacks for each model
const Sale = models.Sale || null;
const SaleItems = models.SaleItems || null;
const CreditLedger = models.CreditLedger || null;
const { round2, addStock, stampHuid, gstSplit, normalizePayments, savePayments, PAYMENT_MODES } = require('../utils/billing');
const loyalty = require('../utils/loyalty');

/**
 * Validate a bill's payment split and return the rows to store.
 * Single-mode bills get one row for the amount paid now; "Mixed" bills must send `payments`
 * that add up to that amount. Returns { error } when the split does not add up.
 */
const resolvePayments = (sale) => {
  const paidNow = round2(sale.is_credit ? sale.initial_payment : sale.final_amount);
  const payments = normalizePayments(sale.payments);
  if (sale.payment_mode === 'Mixed') {
    const sum = round2(payments.reduce((t, p) => t + p.amount, 0));
    if (!payments.length || Math.abs(sum - paidNow) > 1) {
      return { error: `Split payments add up to ${sum.toFixed(2)} but the amount paid is ${paidNow.toFixed(2)}` };
    }
    return { rows: payments };
  }
  if (PAYMENT_MODES.includes(sale.payment_mode) && paidNow > 0) {
    return { rows: [{ payment_mode: sale.payment_mode, amount: paidNow, reference_no: sale.payment_reference || null }] };
  }
  return { rows: [] };
};

/** Income-tax limits that apply to every bill (Sec. 269ST cash limit, Rule 114B PAN). */
const CASH_LIMIT = 200000;
const PAN_REQUIRED_FROM = 200000;

/** Returns an error message when the bill breaks the cash limit or needs the customer's PAN. */
const complianceError = async (sale, paymentRows, transaction) => {
  const cash = paymentRows.filter((p) => p.payment_mode === 'Cash').reduce((t, p) => t + p.amount, 0);
  if (cash >= CASH_LIMIT) {
    return 'Cash of Rs 2,00,000 or more cannot be accepted on one bill (Income-tax Sec. 269ST). Take the rest by UPI, card, cheque or bank transfer.';
  }
  if ((parseFloat(sale.final_amount) || 0) >= PAN_REQUIRED_FROM) {
    const customer = await Customer.findByPk(sale.customer_id, { transaction });
    if (!customer || !customer.pan_number) {
      return "PAN is required for bills of Rs 2,00,000 or more. Add the customer's PAN in Customers first.";
    }
  }
  return null;
};

/** Bill fields the client may set (status / cancellation are server-controlled). */
const pickSaleFields = (sale) => {
  // eslint-disable-next-line no-unused-vars
  const { status, cancel_reason, cancelled_at, cancelled_by, payments, ...fields } = sale;
  return fields;
};

const getStoreNameById = async (req, res) => {
  try {
    const { store_id } = req.params;

    // Validate store_id
    if (!store_id || isNaN(parseInt(store_id))) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Valid store_id is required',
        statusCode: 400,
        error: 'Invalid store_id',
      });
    }

    // Find store by store_id, ensuring it's not deleted
    const store = await Store.findOne({
      where: {
        store_id: parseInt(store_id),
        is_deleted: false,
      },
      attributes: ['store_name'], // Only fetch store_name
    });

    if (!store) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: `Store with ID ${store_id} not found`,
        statusCode: 404,
        error: 'Store not found',
      });
    }

    Logger.info(`Retrieved store name for store_id: ${store_id}`);
    return responseHandler(res, {
      data: { store_name: store.store_name },
      status: 'success',
      message: 'Store name retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error retrieving store name for store_id: ${req.params.store_id}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};


const createSaleWithItemsAndLedger = async (req, res) => {
  try {
    // Big discounts and prices below today's rate need a manager's approval (when the store turns it on)
    const approval = await approvalGate(req, 'Sale');
    if (approval) {
      return responseHandler(res, {
        data: approval, status: 'error', statusCode: 409, error: 'APPROVAL_REQUIRED',
        message: `Needs a manager's approval: ${approval.reasons.join('; ')}`,
      });
    }
    // Check if models are defined
    if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory || !Product) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'One or more required models are not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    // Start a new transaction
    const transaction = await models.sequelize.transaction();

    try {
      const { sale, sale_items, exchange_products, created_by, updated_by } = req.body;

      // Validate input data
      if (!sale || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Sale and sale items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Enhanced validation for required sale fields with explicit store_id check
      if (!sale.customer_id || !sale.employee_id || !sale.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required sale fields',
          statusCode: 400,
          error: 'Invalid sale data',
        });
      }

      // Explicit validation for store_id
      if (!sale.store_id || sale.store_id === '' || isNaN(parseInt(sale.store_id))) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Valid store_id is required',
          statusCode: 400,
          error: 'Missing or invalid store_id',
        });
      }

      // Validate initial_payment for credit sales
      if (sale.is_credit) {
        if (sale.initial_payment === undefined || sale.initial_payment === null || isNaN(parseFloat(sale.initial_payment)) || parseFloat(sale.initial_payment) < 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Valid initial_payment is required for credit sales',
            statusCode: 400,
            error: 'Invalid initial_payment',
          });
        }
      }

      // Fetch inventory settings for the store
      const inventorySettings = (await InventorySettings.findOne({
        where: { store_id: parseInt(sale.store_id), is_deleted: false },
        transaction,
      }))
        || { inventory_stock_type: 0 }; // FIFO until the store chooses in Settings

      // Validate inventory for each sale item
      for (const item of sale_items) {
        if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Invalid product_id or quantity in sale items',
            statusCode: 400,
            error: 'Invalid sale item data',
          });
        }

        // Determine sort order based on inventory_stock_type
        const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';

        // Fetch inventory records for the product in the store
        const inventoryRecords = await Inventory.findAll({
          where: {
            store_id: parseInt(sale.store_id),
            product_id: item.product_id,
            is_deleted: false,
            available_quantity: { [models.Sequelize.Op.gt]: 0 },
          },
          order: [['created_at', sortOrder]],
          transaction,
        });

        if (!inventoryRecords || inventoryRecords.length === 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: `No available inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
            statusCode: 400,
            error: 'Insufficient inventory',
          });
        }

        let remainingQuantity = item.quantity;

        // Check if total available quantity is sufficient
        const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
        if (totalAvailable < remainingQuantity) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
            statusCode: 400,
            error: 'Insufficient inventory',
          });
        }
      }

      // Copy each product's HUID / HSN onto the lines, split the GST and check the payment split
      const stampedItems = await stampHuid(sale_items, transaction);
      const gst = gstSplit(stampedItems, !!sale.is_interstate);
      const paymentCheck = resolvePayments(sale);
      if (paymentCheck.error) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: paymentCheck.error,
          statusCode: 400,
          error: 'Invalid payment split',
        });
      }

      const complianceMsg = await complianceError(sale, paymentCheck.rows, transaction);
      if (complianceMsg) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null, status: 'error', message: complianceMsg, statusCode: 400, error: 'Compliance check failed',
        });
      }

      // Generate a unique invoice_id
      const invoiceId = sale.invoice_id || uuidv4();

      // Prepare sale data with generated invoice_id and explicit store_id
      const saleData = {
        ...pickSaleFields(sale),
        ...gst,
        is_interstate: !!sale.is_interstate,
        round_off: round2(sale.round_off),
        status: 'Active',
        invoice_id: invoiceId,
        store_id: parseInt(sale.store_id),
        created_by,
        updated_by,
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Log the data before creation for debugging
      console.log('Sale data before creation:', saleData);
      Logger.info(`Attempting to create sale with data: ${JSON.stringify(saleData)}`);

      // Step 1: Create the Sale record with explicit error handling
      let saleRecord;
      try {
        saleRecord = await Sale.create(saleData, { transaction });
        console.log(`Created sale with invoice_id: ${saleRecord.invoice_id}`);
        Logger.info(`Created sale with invoice_id: ${saleRecord.invoice_id}`);
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError' && error.fields.invoice_id) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Failed to generate unique invoice ID. Please try again.',
            statusCode: 500,
            error: 'Invoice ID conflict',
          });
        }
        if (error.message.includes("Field 'store_id' doesn't have a default value")) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Store ID is required but was not provided or invalid',
            statusCode: 400,
            error: 'Missing store_id',
          });
        }
        throw error;
      }

      console.log(`Created a new sale record: ${JSON.stringify(saleRecord)}`);
      Logger.info(`Created a new sale record: ${JSON.stringify(saleRecord)}`);

      // Step 2: Create associated SaleItems and update inventory
      const saleItems = stampedItems.map((item) => ({
        ...item,
        sale_id: saleRecord.sale_id,
        hsn_code: item.hsn_code || null,
        created_by,
        updated_by,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      const saleItemRecords = await SaleItems.bulkCreate(saleItems, { transaction });
      await claimPieces(saleItems, saleRecord.sale_id, transaction);

      console.log(`Created ${saleItemRecords.length} sale items`);
      Logger.info(`Created ${saleItemRecords.length} sale items`);

      // Step 3: Update inventory for each sale item
      for (const item of saleItems) {
        const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';

        // Get the product to check if it's a seconds product
        const product = await Product.findByPk(item.product_id, { transaction });

        const inventoryRecords = await Inventory.findAll({
          where: {
            store_id: saleRecord.store_id,
            product_id: item.product_id,
            is_deleted: false,
            available_quantity: { [models.Sequelize.Op.gt]: 0 },
          },
          order: [['created_at', sortOrder]],
          transaction,
        });

        let remainingQuantity = item.quantity;

        for (const inventory of inventoryRecords) {
          if (remainingQuantity <= 0) break;

          const quantityToDeduct = Math.min(inventory.available_quantity, remainingQuantity);
          inventory.available_quantity -= quantityToDeduct;

          // If product is seconds, reduce overall_weight
          if (product && product.is_Seconds) {
            const weightToDeduct = (product.overall_weight / product.quantity) * quantityToDeduct;
            inventory.overall_weight = parseFloat(inventory.overall_weight) - parseFloat(weightToDeduct);
          }

          remainingQuantity -= quantityToDeduct;

          await inventory.save({ transaction });
          console.log(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
          Logger.info(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
        }

        if (remainingQuantity > 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: `Failed to update inventory for product_id: ${item.product_id} due to insufficient stock`,
            statusCode: 500,
            error: 'Inventory update failed',
          });
        }
      }

      // Step 4: Create ExchangeProduct entries if provided
      if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
        const exchangeProducts = exchange_products.map((item) => ({
          ...item,
          sale_id: saleRecord.sale_id,
          store_id: saleRecord.store_id,
          customer_id: saleRecord.customer_id,
          created_by,
          updated_by,
          created_at: new Date(),
          updated_at: new Date(),
        }));

        const exchangeProductRecords = await ExchangeProduct.bulkCreate(exchangeProducts, { transaction });

        console.log(`Created ${exchangeProductRecords.length} exchange products`);
        Logger.info(`Created ${exchangeProductRecords.length} exchange products`);
      }

      // Step 4b: Record how the bill was paid (one row per mode)
      await savePayments({
        reference_type: 'Sale',
        reference_id: saleRecord.sale_id,
        store_id: saleRecord.store_id,
        payments: paymentCheck.rows,
        user_id: created_by,
      }, transaction);

      // Step 4c: Loyalty points for the customer
      await loyalty.awardForSale(saleRecord, created_by, transaction);

      // Step 5: Create CreditLedger entry if sale is on credit
      if (sale.is_credit) {
        const paidAmount = parseFloat(sale.initial_payment) || 0;
        console.log(`Creating credit ledger with initial_payment: ${paidAmount}`);
        Logger.info(`Creating credit ledger with initial_payment: ${paidAmount}`);

        const creditLedgerData = {
          store_id: saleRecord.store_id,
          reference_type: 'Sale',
          reference_id: saleRecord.sale_id,
          customer_id: saleRecord.customer_id,
          vendor_id: null,
          due_amount: saleRecord.final_amount,
          paid_amount: paidAmount,
          balance_amount: saleRecord.final_amount - paidAmount,
          payment_date: new Date(),
          created_by,
          updated_by,
          created_at: new Date(),
          updated_at: new Date(),
        };

        const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });

        console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
        Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
      }

      // Commit the transaction
      await transaction.commit();

      // Fetch the created sale with associated sale items and exchange products for response
      const finalSale = await Sale.findOne({
        where: { sale_id: saleRecord.sale_id },
        include: [
          { model: SaleItems },
          { model: ExchangeProduct },
          { model: CreditLedger }, // Include CreditLedger for verification
          { model: models.BillPayment, as: 'Payments' },
        ],
      });

      return responseHandler(res, {
        data: finalSale,
        status: 'success',
        message: 'Sale, sale items, exchange products, credit ledger, and inventory updated successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error creating sale with items, exchange products, and ledger: ${error.message}`);
      Logger.error(`Error in transaction: ${error.message}`, { stack: error.stack });
      await transaction.rollback();
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: error.statusCode ? error.message : 'Internal server error',
        statusCode: error.statusCode || 500,
        error: error.message,
      });
    }
  } catch (error) {
    console.error(`Error creating sale with items, exchange products, and ledger: ${error.message}`);
    Logger.error(`Error in overall function: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getNextInvoiceId = async (req, res) => {
  try {
    // Find the sale with the highest invoice number
    const lastSale = await Sale.findOne({
      order: [['sale_id', 'DESC']]
    });

    // Generate the next invoice number
    let nextNumber = 1;
    if (lastSale && lastSale.invoice_id) {
      // Extract number from the last invoice_id (assuming format "Inv-XXXX")
      const lastNumber = parseInt(lastSale.invoice_id.split('-')[1], 10);
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    // Format with leading zeros to ensure 4 digits
    const nextInvoiceId = `Inv-${String(nextNumber).padStart(4, '0')}`;

    return res.status(200).json({
      success: true,
      data: {
        next_invoice_id: nextInvoiceId
      }
    });
  } catch (error) {
    console.error('Error getting next invoice ID:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get next invoice ID',
      error: error.message
    });
  }
};

const checkInventoryAvailability = async (req, res) => {
  try {
    // Fetch all non-deleted inventory settings
    const inventorySettings = await InventorySettings.findAll({
      where: {
        is_deleted: false
      },
      attributes: ['store_id', 'inventory_stock_type']
    });

    if (!inventorySettings || inventorySettings.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'No inventory settings found.'
      });
    }

    // Prepare response data
    const responseData = [];

    // Iterate through each store's inventory settings
    for (const setting of inventorySettings) {
      const store_id = setting.store_id;
      const dateFunction = setting.inventory_stock_type === 1 ? 'MAX' : 'MIN';

      // Raw query to get one inventory record per product_id
      // const inventories = await sequelize.query(`
      //   SELECT i.inventory_id, i.store_id, i.product_id, i.available_quantity, i.created_at
      //   FROM inventories i
      //   INNER JOIN (
      //     SELECT product_id, ${dateFunction}(created_at) as target_created_at
      //     FROM inventories
      //     WHERE store_id = :store_id
      //       AND is_deleted = false
      //       AND available_quantity > 0
      //     GROUP BY product_id
      //   ) sub
      //   ON i.product_id = sub.product_id
      //   AND i.created_at = sub.target_created_at
      //   WHERE i.store_id = :store_id
      //     AND i.is_deleted = false
      //     AND i.available_quantity > 0
      //   ORDER BY i.product_id ASC
      // `, {
      //   replacements: { store_id },
      //   type: sequelize.QueryTypes.SELECT
      // });

      // If you want to keep inventory_stock_type logic but get multiple records per product
      const inventories = await sequelize.query(`
  SELECT 
    i.inventory_id, 
    i.store_id, 
    i.product_id, 
    i.available_quantity, 
    i.created_at
  FROM inventories i
  WHERE i.store_id = :store_id
    AND i.is_deleted = false
    AND i.available_quantity > 0
  ORDER BY 
    i.product_id ASC, 
    i.created_at ${setting.inventory_stock_type === 1 ? 'DESC' : 'ASC'}
`, {
        replacements: { store_id },
        type: sequelize.QueryTypes.SELECT
      });


      // Add store data to response
      responseData.push({
        store_id,
        inventory_stock_type: setting.inventory_stock_type,
        inventory_records: inventories.map(inventory => ({
          inventory_id: inventory.inventory_id,
          product_id: inventory.product_id,
          available_quantity: inventory.available_quantity,
          created_at: inventory.created_at
        }))
      });
    }

    // Return success response with filtered inventory data
    return res.status(200).json({
      status: 'success',
      message: 'Inventory data retrieved successfully.',
      data: responseData
    });

  } catch (error) {
    console.error('Error checking inventory availability:', error);
    return res.status(500).json({
      status: 'error',
      message: 'An error occurred while retrieving inventory data.'
    });
  }
};





const getAllRateMasters = async (req, res) => {
  try {
    // Latest rate for each metal and purity. A rate without purity is the pure-metal rate.
    const rates = await sequelize.query(`
      SELECT rm.rate_id, rm.category_id, rm.rate_per_gram, rm.purity_percentage, rm.rate_date, rm.created_at,
             c.category_name AS 'Category.category_name'
      FROM rate_masters rm
      LEFT JOIN categories c ON c.category_id = rm.category_id
      WHERE rm.is_deleted = false
        AND rm.rate_id = (
          SELECT rm2.rate_id FROM rate_masters rm2
          WHERE rm2.category_id = rm.category_id
            AND rm2.purity_percentage <=> rm.purity_percentage
            AND rm2.is_deleted = false
          ORDER BY rm2.rate_date DESC, rm2.rate_id DESC
          LIMIT 1
        )
      ORDER BY rm.category_id ASC, rm.purity_percentage IS NULL DESC, rm.purity_percentage DESC`,
      { type: sequelize.QueryTypes.SELECT, nest: true });

    // Format response
    const formattedRates = rates.map((rate) => ({
      rate_id: rate.rate_id,
      category_id: rate.category_id,
      category_name: rate.Category ? rate.Category.category_name : null,
      rate_per_gram: parseFloat(rate.rate_per_gram),
      purity_percentage: rate.purity_percentage === null ? null : parseFloat(rate.purity_percentage),
      rate_date: rate.rate_date,
      created_at: rate.created_at,
    }));

    // Handle case where no rates are found
    if (!formattedRates.length) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No rates found for any category',
      });
    }

    return res.status(200).json({
      success: true,
      data: formattedRates,
      message: 'Latest rates fetched successfully for all categories',
    });
  } catch (error) {
    console.error('Error fetching rates:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

const updateSaleWithItemsAndLedger = async (req, res) => {
  try {
    // Big discounts and prices below today's rate need a manager's approval (when the store turns it on)
    const approval = await approvalGate(req, 'Sale');
    if (approval) {
      return responseHandler(res, {
        data: approval, status: 'error', statusCode: 409, error: 'APPROVAL_REQUIRED',
        message: `Needs a manager's approval: ${approval.reasons.join('; ')}`,
      });
    }
    // Check if models are defined
    if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'One or more required models are not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    console.log('Received params:', req.params);
    console.log('Received request body:', JSON.stringify(req.body, null, 2));
    Logger.info(`Received update request with params: ${JSON.stringify(req.params)} and body: ${JSON.stringify(req.body)}`);

    // Start a new transaction
    const transaction = await models.sequelize.transaction();

    try {
      const { id } = req.params;
      const parsed_sale_id = parseInt(id, 10);
      if (isNaN(parsed_sale_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid sale ID',
          statusCode: 400,
          error: 'Sale ID must be a number',
        });
      }

      const { sale, sale_items, exchange_products, credit_ledger, created_by, updated_by } = req.body;

      // Validate input
      if (!parsed_sale_id || !sale || !sale_items || !Array.isArray(sale_items) || sale_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Sale ID, sale, and sale items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Enhanced validation for required sale fields
      if (!sale.customer_id || !sale.employee_id || !sale.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required sale fields',
          statusCode: 400,
          error: 'Invalid sale data',
        });
      }

      // Explicit validation for store_id
      if (!sale.store_id || sale.store_id === '' || isNaN(parseInt(sale.store_id))) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Valid store_id is required',
          statusCode: 400,
          error: 'Missing or invalid store_id',
        });
      }

      // Validate created_by and updated_by
      if (!created_by || !updated_by) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Created_by and updated_by are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Validate exchange_products if provided
      if (exchange_products && (!Array.isArray(exchange_products))) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Exchange products must be an array',
          statusCode: 400,
          error: 'Invalid exchange products data',
        });
      }

      // Validate credit_ledger if is_credit is true
      if (sale.is_credit && (!credit_ledger || !credit_ledger.store_id || !credit_ledger.customer_id || !credit_ledger.due_amount)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Credit ledger data is required when sale is on credit',
          statusCode: 400,
          error: 'Invalid credit ledger data',
        });
      }

      // Fetch inventory settings for the store
      const inventorySettings = (await InventorySettings.findOne({
        where: { store_id: parseInt(sale.store_id), is_deleted: false },
        transaction,
      }))
        || { inventory_stock_type: 0 }; // FIFO until the store chooses in Settings

      // Step 1: Find and update the Sale record
      const existingSale = await Sale.findByPk(parsed_sale_id, { transaction });
      if (!existingSale) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Sale not found',
          statusCode: 404,
          error: 'Sale not found',
        });
      }

      if (existingSale.status === 'Cancelled') {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'This invoice is cancelled and can no longer be edited',
          statusCode: 400,
          error: 'Sale cancelled',
        });
      }

      const returnCount = await models.SaleReturn.count({ where: { sale_id: parsed_sale_id }, transaction });
      if (returnCount > 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Items on this invoice were returned (credit note issued), so it can no longer be edited',
          statusCode: 400,
          error: 'Sale has returns',
        });
      }

      const stampedItems = await stampHuid(sale_items, transaction);
      const gst = gstSplit(stampedItems, !!sale.is_interstate);
      const paymentCheck = resolvePayments(sale);
      if (paymentCheck.error) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: paymentCheck.error,
          statusCode: 400,
          error: 'Invalid payment split',
        });
      }

      const complianceMsg = await complianceError(sale, paymentCheck.rows, transaction);
      if (complianceMsg) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null, status: 'error', message: complianceMsg, statusCode: 400, error: 'Compliance check failed',
        });
      }

      try {
        await existingSale.update(
          {
            ...pickSaleFields(sale),
            ...gst,
            is_interstate: !!sale.is_interstate,
            round_off: round2(sale.round_off),
            store_id: parseInt(sale.store_id),
            created_by,
            updated_by,
            updated_at: new Date(),
          },
          { transaction }
        );
        console.log(`Updated sale record: ${JSON.stringify(existingSale)}`);
        Logger.info(`Updated sale record: ${JSON.stringify(existingSale)}`);
      } catch (error) {
        if (error.message.includes("Field 'store_id' doesn't have a default value")) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Store ID is required but was not provided or invalid',
            statusCode: 400,
            error: 'Missing store_id',
          });
        }
        throw error;
      }

      // Step 2: Fetch existing sale items to restore inventory
      const existingSaleItems = await SaleItems.findAll({
        where: { sale_id: parsed_sale_id },
        transaction,
      });

      // Step 3: Handle inventory changes and update sale items
      for (const item of sale_items) {
        if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Invalid product_id or quantity in sale items',
            statusCode: 400,
            error: 'Invalid sale item data',
          });
        }

        // Get the product to check if it's a seconds product
        const product = await Product.findByPk(item.product_id, { transaction });

        // Find the existing item to compare quantities
        const existingItem = existingSaleItems.find(existingItem => existingItem.product_id === item.product_id);

        if (existingItem) {
          // Calculate the difference in quantity
          const quantityDifference = item.quantity - existingItem.quantity;

          if (quantityDifference !== 0) {
            const inventoryRecords = await Inventory.findAll({
              where: {
                store_id: parseInt(sale.store_id),
                product_id: item.product_id,
                is_deleted: false,
                available_quantity: { [models.Sequelize.Op.gt]: 0 },
              },
              order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
              transaction,
            });

            if (quantityDifference > 0) {
              // Need to deduct more inventory
              const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
              if (totalAvailable < quantityDifference) {
                await transaction.rollback();
                return responseHandler(res, {
                  data: null,
                  status: 'error',
                  message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
                  statusCode: 400,
                  error: 'Insufficient inventory',
                });
              }

              let remainingToDeduct = quantityDifference;
              for (const inventory of inventoryRecords) {
                if (remainingToDeduct <= 0) break;

                const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
                inventory.available_quantity -= quantityToDeduct;

                // If product is seconds, reduce overall_weight
                if (product && product.is_Seconds) {
                  const weightToDeduct = (product.overall_weight / product.quantity) * quantityToDeduct;
                  inventory.overall_weight = parseFloat(inventory.overall_weight) - parseFloat(weightToDeduct);
                }

                remainingToDeduct -= quantityToDeduct;

                await inventory.save({ transaction });
                console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
                Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
              }
            } else {
              // Need to restore inventory - calculate the exact amount to restore
              const quantityToRestore = Math.abs(quantityDifference); // This is the actual difference
              const targetInventory = inventoryRecords[0]; // First record after sorting
              if (targetInventory) {
                targetInventory.available_quantity += quantityToRestore;

                // If product is seconds, restore overall_weight
                if (product && product.is_Seconds) {
                  const weightToRestore = (product.overall_weight / product.quantity) * quantityToRestore;
                  targetInventory.overall_weight = parseFloat(targetInventory.overall_weight) + parseFloat(weightToRestore);
                }

                await targetInventory.save({ transaction });
                console.log(`Restored ${quantityToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}, new overall_weight: ${targetInventory.overall_weight}`);
                Logger.info(`Restored ${quantityToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}, new overall_weight: ${targetInventory.overall_weight}`);
              }
            }
          }
        } else {
          // New item, need to deduct full quantity
          const inventoryRecords = await Inventory.findAll({
            where: {
              store_id: parseInt(sale.store_id),
              product_id: item.product_id,
              is_deleted: false,
              available_quantity: { [models.Sequelize.Op.gt]: 0 },
            },
            order: [['created_at', inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC']],
            transaction,
          });

          const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
          if (totalAvailable < item.quantity) {
            await transaction.rollback();
            return responseHandler(res, {
              data: null,
              status: 'error',
              message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${sale.store_id}`,
              statusCode: 400,
              error: 'Insufficient inventory',
            });
          }

          let remainingToDeduct = item.quantity;
          for (const inventory of inventoryRecords) {
            if (remainingToDeduct <= 0) break;

            const quantityToDeduct = Math.min(inventory.available_quantity, remainingToDeduct);
            inventory.available_quantity -= quantityToDeduct;

            // If product is seconds, reduce overall_weight
            if (product && product.is_Seconds) {
              const weightToDeduct = (product.overall_weight / product.quantity) * quantityToDeduct;
              inventory.overall_weight = parseFloat(inventory.overall_weight) - parseFloat(weightToDeduct);
            }

            remainingToDeduct -= quantityToDeduct;

            await inventory.save({ transaction });
            console.log(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
            Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}, new overall_weight: ${inventory.overall_weight}`);
          }
        }
      }

      // Step 3b: Lines removed from the bill go back into stock
      const keptProductIds = new Set(sale_items.map((i) => parseInt(i.product_id, 10)));
      for (const oldItem of existingSaleItems) {
        if (!keptProductIds.has(parseInt(oldItem.product_id, 10))) {
          await addStock({
            store_id: parseInt(sale.store_id),
            product_id: oldItem.product_id,
            quantity: oldItem.quantity,
            user_id: updated_by,
          }, transaction);
        }
      }

      // Step 4: Update SaleItem records (tagged pieces are released, then claimed again by the new lines)
      await releasePieces(parsed_sale_id, transaction);
      await SaleItems.destroy({
        where: { sale_id: parsed_sale_id },
        transaction,
      });

      await claimPieces(stampedItems, parsed_sale_id, transaction);
      for (const item of stampedItems) {
        await SaleItems.create(
          {
            sale_id: parsed_sale_id,
            ...item,
            created_by,
            updated_by,
            created_at: new Date(),
            updated_at: new Date(),
          },
          { transaction }
        );
      }

      // Step 5: Handle ExchangeProduct entries
      const updatedExchangeProductIds = [];
      if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
        for (const item of exchange_products) {
          const exchangeProductData = {
            ...item,
            sale_id: parsed_sale_id,
            store_id: parseInt(sale.store_id),
            customer_id: sale.customer_id,
            created_by,
            updated_by,
            updated_at: new Date(),
          };

          if (item.exchange_id) {
            // Update existing exchange product
            const existingExchangeProduct = await ExchangeProduct.findOne({
              where: {
                exchange_id: item.exchange_id,
                sale_id: parsed_sale_id,
              },
              transaction,
            });

            if (!existingExchangeProduct) {
              await transaction.rollback();
              return responseHandler(res, {
                data: null,
                status: 'error',
                message: `Exchange product with ID ${item.exchange_id} not found for sale ID ${parsed_sale_id}`,
                statusCode: 404,
                error: 'Exchange product not found',
              });
            }

            await existingExchangeProduct.update(exchangeProductData, { transaction });
            updatedExchangeProductIds.push(item.exchange_id);
            console.log(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
            Logger.info(`Updated exchange product: ${JSON.stringify(existingExchangeProduct)}`);
          } else {
            // Create new exchange product
            exchangeProductData.created_at = new Date();
            const newExchangeProduct = await ExchangeProduct.create(exchangeProductData, { transaction });
            updatedExchangeProductIds.push(newExchangeProduct.exchange_id);
            console.log(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
            Logger.info(`Created exchange product: ${JSON.stringify(newExchangeProduct)}`);
          }
        }
      }

      // Delete ExchangeProducts not included in the request
      await ExchangeProduct.destroy({
        where: {
          sale_id: parsed_sale_id,
          exchange_id: { [Op.notIn]: updatedExchangeProductIds },
        },
        transaction,
      });
      console.log(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);
      Logger.info(`Deleted unlisted exchange products for sale_id: ${parsed_sale_id}`);

      // Step 6: Handle CreditLedger entry
      if (sale.is_credit) {
        const creditLedgerData = {
          store_id: credit_ledger.store_id,
          reference_type: 'Sale',
          reference_id: parsed_sale_id,
          customer_id: credit_ledger.customer_id,
          vendor_id: null,
          due_amount: credit_ledger.due_amount,
          paid_amount: credit_ledger.paid_amount || 0,
          balance_amount: credit_ledger.balance_amount || credit_ledger.due_amount - (credit_ledger.paid_amount || 0),
          payment_date: credit_ledger.payment_date || new Date(),
          created_by,
          updated_by,
          updated_at: new Date(),
        };

        const existingCreditLedger = await CreditLedger.findOne({
          where: {
            reference_type: 'Sale',
            reference_id: parsed_sale_id,
          },
          transaction,
        });

        if (existingCreditLedger) {
          await existingCreditLedger.update(creditLedgerData, { transaction });
          console.log(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
          Logger.info(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
        } else {
          creditLedgerData.created_at = new Date();
          const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });
          console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
          Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
        }
      } else {
        await CreditLedger.destroy({
          where: {
            reference_type: 'Sale',
            reference_id: parsed_sale_id,
          },
          transaction,
        });
        console.log(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
        Logger.info(`Deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
      }

      await savePayments({
        reference_type: 'Sale',
        reference_id: parsed_sale_id,
        store_id: parseInt(sale.store_id),
        payments: paymentCheck.rows,
        user_id: updated_by,
      }, transaction);

      // Commit the transaction
      await transaction.commit();

      // Fetch the updated sale with associated sale items and exchange products for response
      const updatedSale = await Sale.findOne({
        where: { sale_id: parsed_sale_id },
        include: [
          { model: SaleItems },
          { model: ExchangeProduct },
          { model: models.BillPayment, as: 'Payments' },
        ],
      });

      return responseHandler(res, {
        data: updatedSale,
        status: 'success',
        message: 'Sale, sale items, exchange products, credit ledger, and inventory updated successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
      Logger.error(`Error in transaction: ${error.message}`, { stack: error.stack });
      await transaction.rollback();
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: error.statusCode ? error.message : 'Internal server error',
        statusCode: error.statusCode || 500,
        error: error.message,
      });
    }
  } catch (error) {
    console.error(`Error updating sale with items, exchange products, and ledger: ${error.message}`);
    Logger.error(`Error in overall function: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getAllSalesWithCustomers = async (req, res) => {
  try {
    const sales = await Sale.findAll({
      include: [
        {
          model: Customer,
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state']
        }
      ],
      order: [['sale_date', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      data: sales,
      count: sales.length,
      message: sales.length === 0 ? 'No sales records found' : 'Sales retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching sales with customers:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getSaleWithCustomerById = async (req, res) => {
  try {
    const saleId = req.params.id;

    const sale = await Sale.findOne({
      where: {
        sale_id: saleId
      },
      include: [
        {
          model: Customer,
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state']
        }
      ]
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: `No sale found with ID: ${saleId}`
      });
    }

    return res.status(200).json({
      success: true,
      data: sale
    });
  } catch (error) {
    console.error(`Error fetching sale with ID ${req.params.id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getSaleById = async (req, res) => {
  try {
    // Check if models are defined
    if (!Sale || !SaleItems || !CreditLedger || !ExchangeProduct || !Customer) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'One or more required models are not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    // Extract sale_id from request parameters
    const { sale_id } = req.params;

    // Validate sale_id
    if (!sale_id || isNaN(parseInt(sale_id))) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Valid sale_id is required',
        statusCode: 400,
        error: 'Invalid sale_id',
      });
    }

    // Fetch the sale with associated data, including Customer
    const sale = await Sale.findOne({
      where: { sale_id: parseInt(sale_id) },
      include: [
        { model: SaleItems, as: 'SaleItems' }, // Include SaleItems
        { model: ExchangeProduct, as: 'ExchangeProducts' }, // Include ExchangeProducts
        { model: models.BillPayment, as: 'Payments' },
        {
          model: CreditLedger,
          as: 'CreditLedgers',
          where: { reference_type: 'Sale' }, // Ensure only sale-related ledger entries
          required: false // Make CreditLedger optional
        },
        {
          model: Customer,
          as: 'Customer', // Include Customer details
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'] // Select specific fields
        }
      ]
    });

    // Check if sale exists
    if (!sale) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Sale not found',
        statusCode: 404,
        error: 'Sale not found',
      });
    }

    console.log(`Fetched sale with sale_id: ${sale.sale_id}`);
    Logger.info(`Fetched sale with sale_id: ${sale.sale_id}`);

    return responseHandler(res, {
      data: sale,
      status: 'success',
      message: 'Sale and associated data retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    console.error(`Error fetching sale by ID: ${error.message}`);
    Logger.error(`Error fetching sale by ID: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};


/**
 * Cancel an invoice. The bill stays on record (marked Cancelled with a reason),
 * the sold pieces go back into stock and any outstanding credit is closed.
 * Used by DELETE /sales/:id and POST /sales/:id/cancel.
 */
const deleteSaleWithItemsAndLedger = async (req, res) => {
  const parsed_sale_id = parseInt(req.params.id, 10);
  if (isNaN(parsed_sale_id)) {
    return responseHandler(res, {
      data: null, status: 'error', message: 'Invalid sale ID', statusCode: 400, error: 'Sale ID must be a number',
    });
  }
  const reason = String((req.body && req.body.reason) || '').trim();
  if (!reason) {
    return responseHandler(res, {
      data: null, status: 'error', message: 'Please give a reason for cancelling this invoice', statusCode: 400, error: 'Reason required',
    });
  }
  const userId = (req.user && (req.user.employee_id || req.user.id)) || null;

  const transaction = await models.sequelize.transaction();
  try {
    const sale = await Sale.findByPk(parsed_sale_id, { transaction });
    if (!sale) {
      await transaction.rollback();
      return responseHandler(res, {
        data: null, status: 'error', message: 'Sale not found', statusCode: 404, error: 'Sale not found',
      });
    }
    if (sale.status === 'Cancelled') {
      await transaction.rollback();
      return responseHandler(res, {
        data: null, status: 'error', message: 'This invoice is already cancelled', statusCode: 400, error: 'Already cancelled',
      });
    }

    // Put the sold pieces back into stock (minus pieces already taken back through returns)
    const items = await SaleItems.findAll({ where: { sale_id: parsed_sale_id }, transaction });
    const returnedRows = await models.SaleReturnItem.findAll({
      where: { sale_item_id: items.map((i) => i.sale_item_id) },
      attributes: ['sale_item_id', 'quantity'],
      transaction,
    });
    const returnedQty = new Map();
    returnedRows.forEach((r) => returnedQty.set(r.sale_item_id, (returnedQty.get(r.sale_item_id) || 0) + r.quantity));
    for (const item of items) {
      await addStock({
        store_id: sale.store_id,
        product_id: item.product_id,
        quantity: (parseInt(item.quantity, 10) || 0) - (returnedQty.get(item.sale_item_id) || 0),
        user_id: userId,
      }, transaction);
    }

    // Points earned on this bill are taken back
    await loyalty.reverseForSale(sale, userId, transaction);

    // Outstanding dues of a cancelled bill are no longer collectable
    await CreditLedger.update(
      { is_deleted: true, updated_at: new Date(), updated_by: userId },
      { where: { reference_type: 'Sale', reference_id: parsed_sale_id }, transaction },
    );

    await releasePieces(parsed_sale_id, transaction);
    await sale.update({
      status: 'Cancelled',
      cancel_reason: reason.slice(0, 1000),
      cancelled_at: new Date(),
      cancelled_by: userId,
      updated_by: userId,
      updated_at: new Date(),
    }, { transaction });

    await transaction.commit();
    Logger.info(`Sale ${parsed_sale_id} cancelled by ${userId}: ${reason}`);
    return responseHandler(res, {
      data: { sale_id: parsed_sale_id, status: 'Cancelled' },
      status: 'success',
      message: 'Invoice cancelled and stock restored',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    await transaction.rollback();
    Logger.error(`Error cancelling sale ${parsed_sale_id}: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null, status: 'error', message: 'Could not cancel the invoice', statusCode: 500, error: error.message,
    });
  }
};

const permanentlyDeleteSaleWithItemsAndLedger = async (req, res) => {
  try {
    if (!Sale || !SaleItems || !CreditLedger) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'One or more required models are not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    const transaction = await models.sequelize.transaction();

    try {
      const { id } = req.params;
      const parsed_sale_id = parseInt(id, 10);

      if (isNaN(parsed_sale_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid sale ID',
          statusCode: 400,
          error: 'Sale ID must be a number',
        });
      }

      // Step 1: Find the Sale record
      const sale = await Sale.findByPk(parsed_sale_id, { transaction });
      if (!sale) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Sale not found',
          statusCode: 404,
          error: 'Sale not found',
        });
      }

      // Step 1b: An active bill's pieces go back into stock before it is removed
      if (sale.status !== 'Cancelled') {
        const items = await SaleItems.findAll({ where: { sale_id: parsed_sale_id }, transaction });
        for (const item of items) {
          await addStock({ store_id: sale.store_id, product_id: item.product_id, quantity: item.quantity }, transaction);
        }
      }
      await releasePieces(parsed_sale_id, transaction);
      await models.BillPayment.destroy({ where: { reference_type: 'Sale', reference_id: parsed_sale_id }, transaction });
      await ExchangeProduct.destroy({ where: { sale_id: parsed_sale_id }, transaction });

      // Step 2: Delete associated CreditLedger entry
      await CreditLedger.destroy({
        where: {
          reference_type: 'Sale',
          reference_id: parsed_sale_id
        },
        transaction
      });

      console.log(`Permanently deleted credit ledger entry for sale_id: ${parsed_sale_id}`);
      Logger.info(`Permanently deleted credit ledger entry for sale_id: ${parsed_sale_id}`);

      // Step 3: Delete associated SaleItems
      await SaleItems.destroy({
        where: { sale_id: parsed_sale_id },
        transaction
      });

      console.log(`Permanently deleted sale items for sale_id: ${parsed_sale_id}`);
      Logger.info(`Permanently deleted sale items for sale_id: ${parsed_sale_id}`);

      // Step 4: Delete the Sale record
      await sale.destroy({ transaction });

      console.log(`Permanently deleted sale record: ${parsed_sale_id}`);
      Logger.info(`Permanently deleted sale record: ${parsed_sale_id}`);

      // Commit the transaction
      await transaction.commit();

      return responseHandler(res, {
        data: { sale_id: parsed_sale_id },
        status: 'success',
        message: 'Sale, sale items, and credit ledger permanently deleted successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error permanently deleting sale with items and ledger: ${error.message}`);
      await transaction.rollback();
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  } catch (error) {
    console.error(`Error permanently deleting sale with items and ledger: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const searchCustomersByPhone = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone || phone.length < 2) {
      return responseHandler(res, {
        data: [],
        status: 'success',
        message: 'Please enter at least 2 digits to search',
        statusCode: 200,
        error: null,
      });
    }

    const customers = await Customer.findAll({
      where: {
        phone: {
          [Op.like]: `%${phone}%`
        }
      },
      attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
      limit: 10,
      order: [['name', 'ASC']]
    });

    return responseHandler(res, {
      data: customers,
      status: 'success',
      message: `Found ${customers.length} customers`,
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    console.error(`Error searching customers: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Failed to search customers',
      statusCode: 500,
      error: error.message,
    });
  }
};

module.exports = {
  createSaleWithItemsAndLedger,
  updateSaleWithItemsAndLedger,
  getAllSalesWithCustomers,
  getNextInvoiceId,
  getSaleWithCustomerById,
  getSaleById,
  deleteSaleWithItemsAndLedger,
  permanentlyDeleteSaleWithItemsAndLedger,
  searchCustomersByPhone,
  getAllRateMasters,
  getStoreNameById,
  checkInventoryAvailability
};