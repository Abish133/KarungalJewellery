// // 'use strict';

// // const { responseHandler, Logger } = require('../utils');
// // const models = require('../models');
// // const { Op } = require('sequelize');  
// // const { Customer, Store, RateMaster, Category, ExchangeProduct, EmployeeMaster, Inventory, InventorySettings } = require('../models');
// // const { v4: uuidv4 } = require('uuid');
// // const { sequelize } = require('../models');

// // // Get model references, with fallbacks for each model
// // const Estimate = models.Estimate || null;
// // const EstimateItem = models.EstimateItem || null;
// // const CreditLedger = models.CreditLedger || null;

// // const getStoreNameById = async (req, res) => {
// //   try {
// //     const { store_id } = req.params;

// //     // Validate store_id
// //     if (!store_id || isNaN(parseInt(store_id))) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Valid store_id is required',
// //         statusCode: 400,
// //         error: 'Invalid store_id',
// //       });
// //     }

// //     // Find store by store_id, ensuring it's not deleted
// //     const store = await Store.findOne({
// //       where: {
// //         store_id: parseInt(store_id),
// //         is_deleted: false,
// //       },
// //       attributes: ['store_name'], // Only fetch store_name
// //     });

// //     if (!store) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: `Store with ID ${store_id} not found`,
// //         statusCode: 404,
// //         error: 'Store not found',
// //       });
// //     }

// //     Logger.info(`Retrieved store name for store_id: ${store_id}`);
// //     return responseHandler(res, {
// //       data: { store_name: store.store_name },
// //       status: 'success',
// //       message: 'Store name retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error retrieving store name for store_id: ${req.params.store_id}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const createEstimateWithItemsAndLedger = async (req, res) => {
// //   try {
// //     // Check if models are defined
// //     if (!Estimate || !EstimateItem || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'One or more required models are not defined in the system',
// //         statusCode: 500,
// //         error: 'Model configuration error',
// //       });
// //     }

// //     // Start a new transaction
// //     const transaction = await models.sequelize.transaction();

// //     try {
// //       const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

// //       // Validate input data
// //       if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Estimate and estimate items are required',
// //           statusCode: 400,
// //           error: 'Invalid input',
// //         });
// //       }

// //       // Enhanced validation for required estimate fields with explicit store_id check
// //       if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Missing required estimate fields',
// //           statusCode: 400,
// //           error: 'Invalid estimate data',
// //         });
// //       }

// //       // Explicit validation for store_id
// //       if (!estimate.store_id || estimate.store_id === '' || isNaN(parseInt(estimate.store_id))) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Valid store_id is required',
// //           statusCode: 400,
// //           error: 'Missing or invalid store_id',
// //         });
// //       }

// //       // Fetch inventory settings for the store
// //       const inventorySettings = await InventorySettings.findOne({
// //         where: { store_id: parseInt(estimate.store_id), is_deleted: false },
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

// //       // Validate inventory for each estimate item
// //       for (const item of estimate_items) {
// //         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Invalid product_id or quantity in estimate items',
// //             statusCode: 400,
// //             error: 'Invalid estimate item data',
// //           });
// //         }

// //         // Determine sort order based on inventory_stock_type
// //         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';

// //         // Fetch inventory records for the product in the store
// //         const inventoryRecords = await Inventory.findAll({
// //           where: {
// //             store_id: parseInt(estimate.store_id),
// //             product_id: item.product_id,
// //             is_deleted: false,
// //             available_quantity: { [models.Sequelize.Op.gt]: 0 },
// //           },
// //           order: [['created_at', sortOrder]],
// //           transaction,
// //         });

// //         if (!inventoryRecords || inventoryRecords.length === 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: `No available inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
// //             statusCode: 400,
// //             error: 'Insufficient inventory',
// //           });
// //         }

// //         let remainingQuantity = item.quantity;

// //         // Check if total available quantity is sufficient
// //         const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
// //         if (totalAvailable < remainingQuantity) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
// //             statusCode: 400,
// //             error: 'Insufficient inventory',
// //           });
// //         }
// //       }

// //       // Validate initial_payment for credit estimates
// //       if (estimate.is_credit) {
// //         if (estimate.initial_payment === undefined || estimate.initial_payment === null || isNaN(parseFloat(estimate.initial_payment)) || parseFloat(estimate.initial_payment) < 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Valid initial_payment is required for credit estimates',
// //             statusCode: 400,
// //             error: 'Invalid initial_payment',
// //           });
// //         }
// //       }

// //       // Prepare estimate data with model-appropriate fields
// //       const estimateData = {
// //         ...estimate,
// //         // Use estimate_number instead of invoice_id
// //         estimate_number: estimate.invoice_id || `est-${Date.now().toString().substring(9)}`, 
// //         store_id: parseInt(estimate.store_id),
// //         status: 'Active', // Set default status
// //         validity_days: 30, // Set default validity days
// //         expiry_date: new Date(new Date().setDate(new Date().getDate() + 30)), // Set expiry date to 30 days from now
// //         created_by,
// //         updated_by,
// //         created_at: new Date(),
// //         updated_at: new Date(),
// //       };

// //       // Log the data before creation for debugging
// //       console.log('Estimate data before creation:', estimateData);
// //       Logger.info(`Attempting to create estimate with data: ${JSON.stringify(estimateData)}`);

// //       // Step 1: Create the Estimate record with explicit error handling
// //       let estimateRecord;
// //       try {
// //         estimateRecord = await Estimate.create(estimateData, { transaction });
// //         console.log(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
// //         Logger.info(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
// //       } catch (error) {
// //         if (error.name === 'SequelizeUniqueConstraintError' && error.fields.estimate_number) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Failed to generate unique estimate number. Please try again.',
// //             statusCode: 500,
// //             error: 'Estimate number conflict',
// //           });
// //         }
// //         if (error.message.includes("Field 'store_id' doesn't have a default value")) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Store ID is required and must be valid',
// //             statusCode: 400,
// //             error: 'Missing or invalid store_id',
// //           });
// //         }
// //         throw error;
// //       }

// //       // Step 2: Create EstimateItem records (singular not plural)
// //       try {
// //         for (const item of estimate_items) {
// //           await EstimateItem.create({
// //             estimate_id: estimateRecord.estimate_id,
// //             ...item,
// //             created_by,
// //             updated_by,
// //             created_at: new Date(),
// //             updated_at: new Date(),
// //           }, { transaction });
// //         }
// //         Logger.info(`Created ${estimate_items.length} estimate items for estimate_id: ${estimateRecord.estimate_id}`);
// //       } catch (error) {
// //         throw error;
// //       }

// //       // Step 3: Update inventory for each estimate item
// //       for (const item of estimate_items) {
// //         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
// //         const inventoryRecords = await Inventory.findAll({
// //           where: {
// //             store_id: estimateRecord.store_id,
// //             product_id: item.product_id,
// //             is_deleted: false,
// //             available_quantity: { [models.Sequelize.Op.gt]: 0 },
// //           },
// //           order: [['created_at', sortOrder]],
// //           transaction,
// //         });

// //         let remainingQuantity = item.quantity;

// //         for (const inventory of inventoryRecords) {
// //           if (remainingQuantity <= 0) break;

// //           const quantityToDeduct = Math.min(inventory.available_quantity, remainingQuantity);
// //           inventory.available_quantity -= quantityToDeduct;
// //           remainingQuantity -= quantityToDeduct;

// //           await inventory.save({ transaction });
// //           console.log(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //           Logger.info(`Updated inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
// //         }

// //         if (remainingQuantity > 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: `Failed to update inventory for product_id: ${item.product_id} due to insufficient stock`,
// //             statusCode: 500,
// //             error: 'Inventory update failed',
// //           });
// //         }
// //       }

// //       // Step 4: Create CreditLedger record if it's a credit estimate
// //       if (estimate.is_credit) {
// //         try {
// //           await CreditLedger.create({
// //             reference_id: estimateRecord.estimate_id,
// //             reference_type: 'Estimate',
// //             customer_id: estimate.customer_id,
// //             store_id: parseInt(estimate.store_id), // Needed for CreditLedger
// //             total_amount: estimate.final_amount,
// //             paid_amount: estimate.initial_payment || 0,
// //             balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
// //             due_amount:estimate.final_amount,
// //             payment_date: new Date(),
// //             payment_mode: estimate.payment_mode,
// //             created_by,
// //             updated_by,
// //             created_at: new Date(),
// //             updated_at: new Date(),
// //           }, { transaction });
// //           Logger.info(`Created credit ledger for estimate_id: ${estimateRecord.estimate_id}`);
// //         } catch (error) {
// //           throw error;
// //         }
// //       }

// //       // Step 5: Create Exchange Products if any
// //       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
// //         try {
// //           for (const exchangeProduct of exchange_products) {
// //             await ExchangeProduct.create({
// //               ...exchangeProduct,
// //               estimate_id: estimateRecord.estimate_id,
// //               sale_id: null,
// //               created_by,
// //               updated_by,
// //               created_at: new Date(),
// //               updated_at: new Date(),
// //             }, { transaction });
// //           }
// //           Logger.info(`Created ${exchange_products.length} exchange products for estimate_id: ${estimateRecord.estimate_id}`);
// //         } catch (error) {
// //           throw error;
// //         }
// //       }

// //       // Commit the transaction
// //       await transaction.commit();
// //       Logger.info(`Estimate with ID ${estimateRecord.estimate_id} created successfully with all related records`);

// //       return responseHandler(res, {
// //         data: {
// //           estimate_id: estimateRecord.estimate_id,
// //           estimate_number: estimateRecord.estimate_number,
// //         },
// //         status: 'success',
// //         message: 'Estimate created successfully',
// //         statusCode: 201,
// //         error: null,
// //       });
// //     } catch (error) {
// //       // Rollback the transaction in case of any error
// //       await transaction.rollback();
// //       Logger.error(`Error creating estimate: ${error.message}`, { stack: error.stack });
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Error creating estimate',
// //         statusCode: 500,
// //         error: error.message,
// //       });
// //     }
// //   } catch (error) {
// //     Logger.error(`Critical error creating estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const getNextEstimateNumber = async (req, res) => {
// //     try {
// //       // Find the latest estimate ordered by estimate_id
// //       const lastEstimate = await Estimate.findOne({
// //         order: [['estimate_id', 'DESC']],
// //         attributes: ['estimate_number']
// //       });
  
// //       let nextNumber = 1;
// //       if (lastEstimate && lastEstimate.estimate_number) {
// //         const lastNumber = parseInt(lastEstimate.estimate_number.split('-')[1], 10);
// //         if (!isNaN(lastNumber)) {
// //           nextNumber = lastNumber + 1;
// //         }
// //       }
  
// //       const nextEstimateNumber = `EST-${String(nextNumber).padStart(4, '0')}`;
      
// //       return res.status(200).json({
// //         success: true,
// //         data: {
// //           next_invoice_id: nextEstimateNumber
// //         }
// //       });
// //     } catch (error) {
// //       console.error('Error fetching next estimate number:', error.message);
// //       return res.status(500).json({
// //         success: false,
// //         message: 'Internal server error'
// //       });
// //     }
// //   };

// // const checkInventoryAvailability = async (req, res) => {
// //   try {
// //     return responseHandler(res, {
// //       data: {},
// //       status: 'success',
// //       message: 'Inventory check not required for estimates',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error checking inventory: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error checking inventory',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const getAllRateMasters = async (req, res) => {
// //   try {
// //     const rateMasters = await RateMaster.findAll({
// //       where: {
// //         is_deleted: false,
// //       },
// //       order: [['created_at', 'DESC']],
// //     });

// //     return responseHandler(res, {
// //       data: rateMasters,
// //       status: 'success',
// //       message: 'Rate masters retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error retrieving rate masters: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error retrieving rate masters',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const updateEstimateWithItemsAndLedger = async (req, res) => {
// //   try {
// //     // Start a new transaction
// //     const transaction = await models.sequelize.transaction();

// //     try {
// //       const { id } = req.params;
// //       const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

// //       // Validate input data
// //       if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Estimate and estimate items are required',
// //           statusCode: 400,
// //           error: 'Invalid input',
// //         });
// //       }

// //       // Check if the estimate exists
// //       const estimateRecord = await Estimate.findByPk(id);
// //       if (!estimateRecord) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: `Estimate with ID ${id} not found`,
// //           statusCode: 404,
// //           error: 'Estimate not found',
// //         });
// //       }

// //       // Validate required estimate fields
// //       if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Missing required estimate fields',
// //           statusCode: 400,
// //           error: 'Invalid estimate data',
// //         });
// //       }

// //       // Fetch inventory settings for the store
// //       const inventorySettings = await InventorySettings.findOne({
// //         where: { store_id: parseInt(estimate.store_id), is_deleted: false },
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

// //       // Step 1: Update the estimate record
// //       await Estimate.update(
// //         {
// //           customer_id: estimate.customer_id,
// //           store_id: parseInt(estimate.store_id),
// //           employee_id: estimate.employee_id,
// //           estimate_date: new Date(estimate.estimate_date),
// //           total_amount: parseFloat(estimate.total_amount),
// //           discount_amount: parseFloat(estimate.discount_amount),
// //           final_amount: parseFloat(estimate.final_amount),
// //           payment_mode: estimate.payment_mode,
// //           is_credit: estimate.is_credit,
// //           initial_payment: estimate.is_credit ? parseFloat(estimate.initial_payment || 0) : 0,
// //           validity_days: estimate.validity_days,
// //           status: estimate.status,
// //           expiry_date: estimate.expiry_date,
// //           notes: estimate.notes,
// //           updated_by,
// //           updated_at: new Date(),
// //         },
// //         {
// //           where: { estimate_id: id },
// //           transaction,
// //         }
// //       );

// //       // Step 2: Fetch existing estimate items to restore inventory
// //       const existingEstimateItems = await EstimateItem.findAll({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       // Step 3: Handle inventory changes and update estimate items
// //       for (const item of estimate_items) {
// //         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
// //           await transaction.rollback();
// //           return responseHandler(res, {
// //             data: null,
// //             status: 'error',
// //             message: 'Invalid product_id or quantity in estimate items',
// //             statusCode: 400,
// //             error: 'Invalid estimate item data',
// //           });
// //         }

// //         // Find the existing item to compare quantities
// //         const existingItem = existingEstimateItems.find(existingItem => existingItem.product_id === item.product_id);
        
// //         if (existingItem) {
// //           // Calculate the difference in quantity
// //           const quantityDifference = item.quantity - existingItem.quantity;
          
// //           if (quantityDifference !== 0) {
// //             const inventoryRecords = await Inventory.findAll({
// //               where: {
// //                 store_id: parseInt(estimate.store_id),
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
// //                   message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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
// //               store_id: parseInt(estimate.store_id),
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
// //               message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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

// //       // Step 4: Update EstimateItem records
// //       await EstimateItem.destroy({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       for (const item of estimate_items) {
// //         await EstimateItem.create(
// //           {
// //             estimate_id: id,
// //             ...item,
// //             created_by,
// //             updated_by,
// //             created_at: new Date(),
// //             updated_at: new Date(),
// //           },
// //           { transaction }
// //         );
// //       }

// //       // Step 5: Update CreditLedger if it's a credit estimate
// //       if (estimate.is_credit) {
// //         const creditLedger = await CreditLedger.findOne({
// //           where: {
// //             reference_id: id,
// //             reference_type: 'Estimate',
// //           },
// //           transaction,
// //         });

// //         if (creditLedger) {
// //           // Update existing credit ledger
// //           await CreditLedger.update(
// //             {
// //               total_amount: estimate.final_amount,
// //               paid_amount: estimate.initial_payment || 0,
// //               balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
// //               due_amount: estimate.final_amount,
// //               payment_mode: estimate.payment_mode,
// //               updated_by,
// //               updated_at: new Date(),
// //             },
// //             {
// //               where: {
// //                 reference_id: id,
// //                 reference_type: 'Estimate',
// //               },
// //               transaction,
// //             }
// //           );
// //         } else {
// //           // Create new credit ledger if it doesn't exist
// //           await CreditLedger.create(
// //             {
// //               reference_id: id,
// //               reference_type: 'Estimate',
// //               store_id: parseInt(estimate.store_id),
// //               customer_id: estimate.customer_id,
// //               total_amount: estimate.final_amount,
// //               paid_amount: estimate.initial_payment || 0,
// //               balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
// //               due_amount: estimate.final_amount,
// //               payment_date: new Date(),
// //               payment_mode: estimate.payment_mode,
// //               created_by,
// //               updated_by,
// //               created_at: new Date(),
// //               updated_at: new Date(),
// //             },
// //             { transaction }
// //           );
// //         }
// //       } else {
// //         // Delete any existing credit ledger if it's not a credit estimate anymore
// //         await CreditLedger.destroy({
// //           where: {
// //             reference_id: id,
// //             reference_type: 'Estimate',
// //           },
// //           transaction,
// //         });
// //       }

// //       // Step 6: Handle Exchange Products
// //       await ExchangeProduct.destroy({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
// //         for (const exchangeProduct of exchange_products) {
// //           await ExchangeProduct.create(
// //             {
// //               ...exchangeProduct,
// //               estimate_id: id,
// //               sale_id: null,
// //               created_by,
// //               updated_by,
// //               created_at: new Date(),
// //               updated_at: new Date(),
// //             },
// //             { transaction }
// //           );
// //         }
// //       }

// //       // Commit the transaction
// //       await transaction.commit();

// //       return responseHandler(res, {
// //         data: { estimate_id: id },
// //         status: 'success',
// //         message: 'Estimate updated successfully',
// //         statusCode: 200,
// //         error: null,
// //       });
// //     } catch (error) {
// //       // Rollback the transaction in case of any error
// //       await transaction.rollback();
// //       Logger.error(`Error updating estimate: ${error.message}`, { stack: error.stack });
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Error updating estimate',
// //         statusCode: 500,
// //         error: error.message,
// //       });
// //     }
// //   } catch (error) {
// //     Logger.error(`Critical error updating estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const getAllEstimatesWithCustomers = async (req, res) => {
// //   try {
// //     const estimates = await Estimate.findAll({
// //       include: [
// //         {
// //           model: Customer,
// //           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
// //         },
// //       ],
// //       order: [['created_at', 'DESC']],
// //     });

// //     return responseHandler(res, {
// //       data: estimates,
// //       status: 'success',
// //       message: 'Estimates retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error retrieving estimates: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error retrieving estimates',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const getEstimateWithCustomerById = async (req, res) => {
// //   try {
// //     const { estimate_id } = req.params;
// //     const estimate = await Estimate.findOne({
// //       where: { estimate_id },
// //       include: [
// //         {
// //           model: Customer,
// //           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
// //         },
// //       ],
// //     });

// //     if (!estimate) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Estimate not found',
// //         statusCode: 404,
// //         error: 'Estimate not found',
// //       });
// //     }

// //     return responseHandler(res, {
// //       data: estimate,
// //       status: 'success',
// //       message: 'Estimate retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error retrieving estimate',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const getEstimateById = async (req, res) => {
// //   try {
// //     const { estimate_id } = req.params;
    
// //     // First get the estimate without problematic associations
// //     const estimate = await Estimate.findOne({
// //       where: { estimate_id },
// //       include: [
// //         {
// //           model: EstimateItem,
// //           attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] },
// //         },
// //         {
// //           model: Customer,
// //           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
// //         },
// //       ],
// //     });

// //     if (!estimate) {
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Estimate not found',
// //         statusCode: 404,
// //         error: 'Estimate not found',
// //       });
// //     }

// //     // Get credit ledger separately
// //     let creditLedger = null;
// //     if (estimate.is_credit) {
// //       creditLedger = await CreditLedger.findOne({
// //         where: { 
// //           reference_id: estimate_id,
// //           reference_type: 'Estimate'
// //         }
// //       });
// //     }

// //     // Get exchange products separately
// //     const exchangeProducts = await ExchangeProduct.findAll({
// //       where: { 
// //         estimate_id: estimate_id,
// //         is_deleted: false
// //       },
// //       attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] }
// //     });

// //     // Map estimate_number to invoice_id for frontend compatibility
// //     const responseData = {
// //       ...estimate.toJSON(),
// //       invoice_id: estimate.estimate_number,
// //       // Add CreditLedger manually if found
// //       CreditLedger: creditLedger ? [creditLedger] : [],
// //       // Add ExchangeProduct manually
// //       ExchangeProduct: exchangeProducts || []
// //     };

// //     return responseHandler(res, {
// //       data: responseData,
// //       status: 'success',
// //       message: 'Estimate retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error retrieving estimate',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const deleteEstimateWithItemsAndLedger = async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     const transaction = await models.sequelize.transaction();

// //     try {
// //       // Check if the estimate exists
// //       const estimate = await Estimate.findByPk(id, { transaction });
// //       if (!estimate) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Estimate not found',
// //           statusCode: 404,
// //           error: 'Estimate not found',
// //         });
// //       }

// //       // Soft delete is not handled by updating status field, not is_deleted since that doesn't exist
// //       await Estimate.update(
// //         {
// //           status: 'Cancelled',
// //           updated_at: new Date(),
// //         },
// //         {
// //           where: { estimate_id: id },
// //           transaction,
// //         }
// //       );

// //       // Delete any credit ledger entries
// //       await CreditLedger.update(
// //         {
// //           is_deleted: true,
// //           updated_at: new Date(),
// //         },
// //         {
// //           where: { reference_id: id, reference_type: 'Estimate' },
// //           transaction,
// //         }
// //       );

// //       // Soft delete any exchange products
// //       await ExchangeProduct.update(
// //         {
// //           is_deleted: true,
// //           updated_at: new Date(),
// //         },
// //         {
// //           where: { estimate_id: id },
// //           transaction,
// //         }
// //       );

// //       await transaction.commit();
// //       return responseHandler(res, {
// //         data: { estimate_id: id },
// //         status: 'success',
// //         message: 'Estimate deleted successfully',
// //         statusCode: 200,
// //         error: null,
// //       });
// //     } catch (error) {
// //       await transaction.rollback();
// //       Logger.error(`Error deleting estimate: ${error.message}`, { stack: error.stack });
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Error deleting estimate',
// //         statusCode: 500,
// //         error: error.message,
// //       });
// //     }
// //   } catch (error) {
// //     Logger.error(`Critical error deleting estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const permanentlyDeleteEstimateWithItemsAndLedger = async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     const transaction = await models.sequelize.transaction();

// //     try {
// //       // Check if the estimate exists
// //       const estimate = await Estimate.findByPk(id, { transaction });
// //       if (!estimate) {
// //         await transaction.rollback();
// //         return responseHandler(res, {
// //           data: null,
// //           status: 'error',
// //           message: 'Estimate not found',
// //           statusCode: 404,
// //           error: 'Estimate not found',
// //         });
// //       }

// //       // Permanently delete the exchange products first (due to foreign key constraints)
// //       await ExchangeProduct.destroy({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       // Permanently delete the credit ledger entries
// //       await CreditLedger.destroy({
// //         where: { reference_id: id, reference_type: 'Estimate' },
// //         transaction,
// //       });

// //       // Permanently delete the estimate items
// //       await EstimateItem.destroy({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       // Finally, permanently delete the estimate
// //       await Estimate.destroy({
// //         where: { estimate_id: id },
// //         transaction,
// //       });

// //       await transaction.commit();
// //       return responseHandler(res, {
// //         data: { estimate_id: id },
// //         status: 'success',
// //         message: 'Estimate permanently deleted',
// //         statusCode: 200,
// //         error: null,
// //       });
// //     } catch (error) {
// //       await transaction.rollback();
// //       Logger.error(`Error permanently deleting estimate: ${error.message}`, { stack: error.stack });
// //       return responseHandler(res, {
// //         data: null,
// //         status: 'error',
// //         message: 'Error permanently deleting estimate',
// //         statusCode: 500,
// //         error: error.message,
// //       });
// //     }
// //   } catch (error) {
// //     Logger.error(`Critical error permanently deleting estimate: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Internal server error',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // const searchCustomersByPhone = async (req, res) => {
// //   try {
// //     const { phone } = req.query;
    
// //     if (!phone || phone.length < 2) {
// //       return responseHandler(res, {
// //         data: [],
// //         status: 'success',
// //         message: 'Please provide at least 2 digits to search',
// //         statusCode: 200,
// //         error: null,
// //       });
// //     }

// //     const customers = await Customer.findAll({
// //       where: {
// //         phone: {
// //           [Op.like]: `%${phone}%`,
// //         },
// //         is_deleted: false,
// //       },
// //       limit: 10,
// //     });

// //     return responseHandler(res, {
// //       data: customers,
// //       status: 'success',
// //       message: 'Customers retrieved successfully',
// //       statusCode: 200,
// //       error: null,
// //     });
// //   } catch (error) {
// //     Logger.error(`Error searching customers: ${error.message}`, { stack: error.stack });
// //     return responseHandler(res, {
// //       data: null,
// //       status: 'error',
// //       message: 'Error searching customers',
// //       statusCode: 500,
// //       error: error.message,
// //     });
// //   }
// // };

// // module.exports = {
// //   getStoreNameById,
// //   createEstimateWithItemsAndLedger,
// //   getNextEstimateNumber,
// //   checkInventoryAvailability,
// //   getAllRateMasters,
// //   updateEstimateWithItemsAndLedger,
// //   getAllEstimatesWithCustomers,
// //   getEstimateWithCustomerById,
// //   getEstimateById,
// //   deleteEstimateWithItemsAndLedger,
// //   permanentlyDeleteEstimateWithItemsAndLedger,
// //   searchCustomersByPhone,
// // }; 


// 'use strict';

// const { responseHandler, Logger } = require('../utils');
// const models = require('../models');
// const { Op } = require('sequelize');  
// const { Customer, Store, RateMaster, Category, ExchangeProduct, EmployeeMaster, Inventory, InventorySettings } = require('../models');
// const { v4: uuidv4 } = require('uuid');
// const { sequelize } = require('../models');

// // Get model references, with fallbacks for each model
// const Estimate = models.Estimate || null;
// const EstimateItem = models.EstimateItem || null;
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

// const createEstimateWithItemsAndLedger = async (req, res) => {
//   try {
//     // Check if models are defined
//     if (!Estimate || !EstimateItem || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory) {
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
//       const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

//       // Validate input data
//       if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Estimate and estimate items are required',
//           statusCode: 400,
//           error: 'Invalid input',
//         });
//       }

//       // Enhanced validation for required estimate fields with explicit store_id check
//       if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Missing required estimate fields',
//           statusCode: 400,
//           error: 'Invalid estimate data',
//         });
//       }

//       // Explicit validation for store_id
//       if (!estimate.store_id || estimate.store_id === '' || isNaN(parseInt(estimate.store_id))) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Valid store_id is required',
//           statusCode: 400,
//           error: 'Missing or invalid store_id',
//         });
//       }

//       // Fetch inventory settings for the store
//       const inventorySettings = await InventorySettings.findOne({
//         where: { store_id: parseInt(estimate.store_id), is_deleted: false },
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

//       // Validate inventory for each estimate item
//       for (const item of estimate_items) {
//         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Invalid product_id or quantity in estimate items',
//             statusCode: 400,
//             error: 'Invalid estimate item data',
//           });
//         }

//         // Determine sort order based on inventory_stock_type
//         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';

//         // Fetch inventory records for the product in the store
//         const inventoryRecords = await Inventory.findAll({
//           where: {
//             store_id: parseInt(estimate.store_id),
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
//             message: `No available inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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
//             message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
//             statusCode: 400,
//             error: 'Insufficient inventory',
//           });
//         }
//       }

//       // Validate initial_payment for credit estimates
//       if (estimate.is_credit) {
//         if (estimate.initial_payment === undefined || estimate.initial_payment === null || isNaN(parseFloat(estimate.initial_payment)) || parseFloat(estimate.initial_payment) < 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Valid initial_payment is required for credit estimates',
//             statusCode: 400,
//             error: 'Invalid initial_payment',
//           });
//         }
//       }

//       // Prepare estimate data with model-appropriate fields
//       const estimateData = {
//         ...estimate,
//         // Use estimate_number instead of invoice_id
//         estimate_number: estimate.invoice_id || `est-${Date.now().toString().substring(9)}`, 
//         store_id: parseInt(estimate.store_id),
//         status: 'Active', // Set default status
//         validity_days: 30, // Set default validity days
//         expiry_date: new Date(new Date().setDate(new Date().getDate() + 30)), // Set expiry date to 30 days from now
//         created_by,
//         updated_by,
//         created_at: new Date(),
//         updated_at: new Date(),
//       };

//       // Log the data before creation for debugging
//       console.log('Estimate data before creation:', estimateData);
//       Logger.info(`Attempting to create estimate with data: ${JSON.stringify(estimateData)}`);

//       // Step 1: Create the Estimate record with explicit error handling
//       let estimateRecord;
//       try {
//         estimateRecord = await Estimate.create(estimateData, { transaction });
//         console.log(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
//         Logger.info(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
//       } catch (error) {
//         if (error.name === 'SequelizeUniqueConstraintError' && error.fields.estimate_number) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Failed to generate unique estimate number. Please try again.',
//             statusCode: 500,
//             error: 'Estimate number conflict',
//           });
//         }
//         if (error.message.includes("Field 'store_id' doesn't have a default value")) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Store ID is required and must be valid',
//             statusCode: 400,
//             error: 'Missing or invalid store_id',
//           });
//         }
//         throw error;
//       }

//       // Step 2: Create EstimateItem records (singular not plural)
//       try {
//         for (const item of estimate_items) {
//           await EstimateItem.create({
//             estimate_id: estimateRecord.estimate_id,
//             ...item,
//             created_by,
//             updated_by,
//             created_at: new Date(),
//             updated_at: new Date(),
//           }, { transaction });
//         }
//         Logger.info(`Created ${estimate_items.length} estimate items for estimate_id: ${estimateRecord.estimate_id}`);
//       } catch (error) {
//         throw error;
//       }

//       // Step 3: Update inventory for each estimate item
//       for (const item of estimate_items) {
//         const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
//         const inventoryRecords = await Inventory.findAll({
//           where: {
//             store_id: estimateRecord.store_id,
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

//       // Step 4: Create CreditLedger record if it's a credit estimate
//       if (estimate.is_credit) {
//         try {
//           await CreditLedger.create({
//             reference_id: estimateRecord.estimate_id,
//             reference_type: 'Estimate',
//             customer_id: estimate.customer_id,
//             store_id: parseInt(estimate.store_id), // Needed for CreditLedger
//             total_amount: estimate.final_amount,
//             paid_amount: estimate.initial_payment || 0,
//             balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
//             due_amount:estimate.final_amount,
//             payment_date: new Date(),
//             payment_mode: estimate.payment_mode,
//             created_by,
//             updated_by,
//             created_at: new Date(),
//             updated_at: new Date(),
//           }, { transaction });
//           Logger.info(`Created credit ledger for estimate_id: ${estimateRecord.estimate_id}`);
//         } catch (error) {
//           throw error;
//         }
//       }

//       // Step 5: Create Exchange Products if any
//       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
//         try {
//           for (const exchangeProduct of exchange_products) {
//             await ExchangeProduct.create({
//               ...exchangeProduct,
//               estimate_id: estimateRecord.estimate_id,
//               sale_id: null,
//               created_by,
//               updated_by,
//               created_at: new Date(),
//               updated_at: new Date(),
//             }, { transaction });
//           }
//           Logger.info(`Created ${exchange_products.length} exchange products for estimate_id: ${estimateRecord.estimate_id}`);
//         } catch (error) {
//           throw error;
//         }
//       }

//       // Commit the transaction
//       await transaction.commit();
//       Logger.info(`Estimate with ID ${estimateRecord.estimate_id} created successfully with all related records`);

//       return responseHandler(res, {
//         data: {
//           estimate_id: estimateRecord.estimate_id,
//           estimate_number: estimateRecord.estimate_number,
//         },
//         status: 'success',
//         message: 'Estimate created successfully',
//         statusCode: 201,
//         error: null,
//       });
//     } catch (error) {
//       // Rollback the transaction in case of any error
//       await transaction.rollback();
//       Logger.error(`Error creating estimate: ${error.message}`, { stack: error.stack });
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Error creating estimate',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     Logger.error(`Critical error creating estimate: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getNextEstimateNumber = async (req, res) => {
//     try {
//       // Find the latest estimate ordered by estimate_id
//       const lastEstimate = await Estimate.findOne({
//         order: [['estimate_id', 'DESC']],
//         attributes: ['estimate_number']
//       });
  
//       let nextNumber = 1;
//       if (lastEstimate && lastEstimate.estimate_number) {
//         const lastNumber = parseInt(lastEstimate.estimate_number.split('-')[1], 10);
//         if (!isNaN(lastNumber)) {
//           nextNumber = lastNumber + 1;
//         }
//       }
  
//       const nextEstimateNumber = `EST-${String(nextNumber).padStart(4, '0')}`;
      
//       return res.status(200).json({
//         success: true,
//         data: {
//           next_invoice_id: nextEstimateNumber
//         }
//       });
//     } catch (error) {
//       console.error('Error fetching next estimate number:', error.message);
//       return res.status(500).json({
//         success: false,
//         message: 'Internal server error'
//       });
//     }
//   };

// const checkInventoryAvailability = async (req, res) => {
//   try {
//     return responseHandler(res, {
//       data: {},
//       status: 'success',
//       message: 'Inventory check not required for estimates',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error checking inventory: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error checking inventory',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getAllRateMasters = async (req, res) => {
//   try {
//     const rateMasters = await RateMaster.findAll({
//       where: {
//         is_deleted: false,
//       },
//       order: [['created_at', 'DESC']],
//     });

//     return responseHandler(res, {
//       data: rateMasters,
//       status: 'success',
//       message: 'Rate masters retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error retrieving rate masters: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error retrieving rate masters',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const updateEstimateWithItemsAndLedger = async (req, res) => {
//   try {
//     // Start a new transaction
//     const transaction = await models.sequelize.transaction();

//     try {
//       const { id } = req.params;
//       const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

//       // Validate input data
//       if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Estimate and estimate items are required',
//           statusCode: 400,
//           error: 'Invalid input',
//         });
//       }

//       // Check if the estimate exists
//       const estimateRecord = await Estimate.findByPk(id);
//       if (!estimateRecord) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: `Estimate with ID ${id} not found`,
//           statusCode: 404,
//           error: 'Estimate not found',
//         });
//       }

//       // Validate required estimate fields
//       if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Missing required estimate fields',
//           statusCode: 400,
//           error: 'Invalid estimate data',
//         });
//       }

//       // Fetch inventory settings for the store
//       const inventorySettings = await InventorySettings.findOne({
//         where: { store_id: parseInt(estimate.store_id), is_deleted: false },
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

//       // Step 1: Update the estimate record
//       await Estimate.update(
//         {
//           customer_id: estimate.customer_id,
//           store_id: parseInt(estimate.store_id),
//           employee_id: estimate.employee_id,
//           estimate_date: new Date(estimate.estimate_date),
//           total_amount: parseFloat(estimate.total_amount),
//           discount_amount: parseFloat(estimate.discount_amount),
//           final_amount: parseFloat(estimate.final_amount),
//           payment_mode: estimate.payment_mode,
//           is_credit: estimate.is_credit,
//           initial_payment: estimate.is_credit ? parseFloat(estimate.initial_payment || 0) : 0,
//           validity_days: estimate.validity_days,
//           status: estimate.status,
//           expiry_date: estimate.expiry_date,
//           notes: estimate.notes,
//           updated_by,
//           updated_at: new Date(),
//         },
//         {
//           where: { estimate_id: id },
//           transaction,
//         }
//       );

//       // Step 2: Fetch existing estimate items to restore inventory
//       const existingEstimateItems = await EstimateItem.findAll({
//         where: { estimate_id: id },
//         transaction,
//       });

//       // Step 3: Handle inventory changes and update estimate items
//       for (const item of estimate_items) {
//         if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
//           await transaction.rollback();
//           return responseHandler(res, {
//             data: null,
//             status: 'error',
//             message: 'Invalid product_id or quantity in estimate items',
//             statusCode: 400,
//             error: 'Invalid estimate item data',
//           });
//         }

//         // Find the existing item to compare quantities
//         const existingItem = existingEstimateItems.find(existingItem => existingItem.product_id === item.product_id);
        
//         if (existingItem) {
//           // Calculate the difference in quantity
//           const quantityDifference = item.quantity - existingItem.quantity;
          
//           if (quantityDifference !== 0) {
//             const inventoryRecords = await Inventory.findAll({
//               where: {
//                 store_id: parseInt(estimate.store_id),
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
//                   message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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
//                 Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//               }
//             } else {
//               // Need to restore inventory - calculate the exact amount to restore
//               const quantityToRestore = Math.abs(quantityDifference); // This is the actual difference
//               const targetInventory = inventoryRecords[0]; // First record after sorting
//               if (targetInventory) {
//                 targetInventory.available_quantity += quantityToRestore;
//                 await targetInventory.save({ transaction });
//                 Logger.info(`Restored ${quantityToRestore} to inventory_id: ${targetInventory.inventory_id}, new available_quantity: ${targetInventory.available_quantity}`);
//               }
//             }
//           }
//         } else {
//           // New item, need to deduct full quantity
//           const inventoryRecords = await Inventory.findAll({
//             where: {
//               store_id: parseInt(estimate.store_id),
//               product_id: item.product_id,
//               is_deleted: false,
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
//               message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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
//             Logger.info(`Deducted ${quantityToDeduct} from inventory_id: ${inventory.inventory_id}, new available_quantity: ${inventory.available_quantity}`);
//           }
//         }
//       }

//       // Step 4: Update EstimateItem records
//       await EstimateItem.destroy({
//         where: { estimate_id: id },
//         transaction,
//       });

//       for (const item of estimate_items) {
//         await EstimateItem.create(
//           {
//             estimate_id: id,
//             ...item,
//             created_by,
//             updated_by,
//             created_at: new Date(),
//             updated_at: new Date(),
//           },
//           { transaction }
//         );
//       }

//       // Step 5: Update CreditLedger if it's a credit estimate
//       if (estimate.is_credit) {
//         const creditLedger = await CreditLedger.findOne({
//           where: {
//             reference_id: id,
//             reference_type: 'Estimate',
//           },
//           transaction,
//         });

//         if (creditLedger) {
//           // Update existing credit ledger
//           await CreditLedger.update(
//             {
//               total_amount: estimate.final_amount,
//               paid_amount: estimate.initial_payment || 0,
//               balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
//               due_amount: estimate.final_amount,
//               payment_mode: estimate.payment_mode,
//               updated_by,
//               updated_at: new Date(),
//             },
//             {
//               where: {
//                 reference_id: id,
//                 reference_type: 'Estimate',
//               },
//               transaction,
//             }
//           );
//         } else {
//           // Create new credit ledger if it doesn't exist
//           await CreditLedger.create(
//             {
//               reference_id: id,
//               reference_type: 'Estimate',
//               store_id: parseInt(estimate.store_id),
//               customer_id: estimate.customer_id,
//               total_amount: estimate.final_amount,
//               paid_amount: estimate.initial_payment || 0,
//               balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
//               due_amount: estimate.final_amount,
//               payment_date: new Date(),
//               payment_mode: estimate.payment_mode,
//               created_by,
//               updated_by,
//               created_at: new Date(),
//               updated_at: new Date(),
//             },
//             { transaction }
//           );
//         }
//       } else {
//         // Delete any existing credit ledger if it's not a credit estimate anymore
//         await CreditLedger.destroy({
//           where: {
//             reference_id: id,
//             reference_type: 'Estimate',
//           },
//           transaction,
//         });
//       }

//       // Step 6: Handle Exchange Products
//       await ExchangeProduct.destroy({
//         where: { estimate_id: id },
//         transaction,
//       });

//       if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
//         for (const exchangeProduct of exchange_products) {
//           await ExchangeProduct.create(
//             {
//               ...exchangeProduct,
//               estimate_id: id,
//               sale_id: null,
//               created_by,
//               updated_by,
//               created_at: new Date(),
//               updated_at: new Date(),
//             },
//             { transaction }
//           );
//         }
//       }

//       // Commit the transaction
//       await transaction.commit();

//       return responseHandler(res, {
//         data: { estimate_id: id },
//         status: 'success',
//         message: 'Estimate updated successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       // Rollback the transaction in case of any error
//       await transaction.rollback();
//       Logger.error(`Error updating estimate: ${error.message}`, { stack: error.stack });
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Error updating estimate',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     Logger.error(`Critical error updating estimate: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getAllEstimatesWithCustomers = async (req, res) => {
//   try {
//     const estimates = await Estimate.findAll({
//       include: [
//         {
//           model: Customer,
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
//         },
//       ],
//       order: [['created_at', 'DESC']],
//     });

//     return responseHandler(res, {
//       data: estimates,
//       status: 'success',
//       message: 'Estimates retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error retrieving estimates: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error retrieving estimates',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getEstimateWithCustomerById = async (req, res) => {
//   try {
//     const { estimate_id } = req.params;
//     const estimate = await Estimate.findOne({
//       where: { estimate_id },
//       include: [
//         {
//           model: Customer,
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
//         },
//       ],
//     });

//     if (!estimate) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Estimate not found',
//         statusCode: 404,
//         error: 'Estimate not found',
//       });
//     }

//     return responseHandler(res, {
//       data: estimate,
//       status: 'success',
//       message: 'Estimate retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error retrieving estimate',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const getEstimateById = async (req, res) => {
//   try {
//     const { estimate_id } = req.params;
    
//     // First get the estimate without problematic associations
//     const estimate = await Estimate.findOne({
//       where: { estimate_id },
//       include: [
//         {
//           model: EstimateItem,
//           attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] },
//         },
//         {
//           model: Customer,
//           attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
//         },
//       ],
//     });

//     if (!estimate) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Estimate not found',
//         statusCode: 404,
//         error: 'Estimate not found',
//       });
//     }

//     // Get credit ledger separately
//     let creditLedger = null;
//     if (estimate.is_credit) {
//       creditLedger = await CreditLedger.findOne({
//         where: { 
//           reference_id: estimate_id,
//           reference_type: 'Estimate'
//         }
//       });
//     }

//     // Get exchange products separately
//     const exchangeProducts = await ExchangeProduct.findAll({
//       where: { 
//         estimate_id: estimate_id,
//         is_deleted: false
//       },
//       attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] }
//     });

//     // Map estimate_number to invoice_id for frontend compatibility
//     const responseData = {
//       ...estimate.toJSON(),
//       invoice_id: estimate.estimate_number,
//       // Add CreditLedger manually if found
//       CreditLedger: creditLedger ? [creditLedger] : [],
//       // Add ExchangeProduct manually
//       ExchangeProduct: exchangeProducts || []
//     };

//     return responseHandler(res, {
//       data: responseData,
//       status: 'success',
//       message: 'Estimate retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error retrieving estimate',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const deleteEstimateWithItemsAndLedger = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const transaction = await models.sequelize.transaction();

//     try {
//       // Check if the estimate exists
//       const estimate = await Estimate.findByPk(id, { transaction });
//       if (!estimate) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Estimate not found',
//           statusCode: 404,
//           error: 'Estimate not found',
//         });
//       }

//       // Soft delete is not handled by updating status field, not is_deleted since that doesn't exist
//       await Estimate.update(
//         {
//           status: 'Cancelled',
//           updated_at: new Date(),
//         },
//         {
//           where: { estimate_id: id },
//           transaction,
//         }
//       );

//       // Delete any credit ledger entries
//       await CreditLedger.update(
//         {
//           is_deleted: true,
//           updated_at: new Date(),
//         },
//         {
//           where: { reference_id: id, reference_type: 'Estimate' },
//           transaction,
//         }
//       );

//       // Soft delete any exchange products
//       await ExchangeProduct.update(
//         {
//           is_deleted: true,
//           updated_at: new Date(),
//         },
//         {
//           where: { estimate_id: id },
//           transaction,
//         }
//       );

//       await transaction.commit();
//       return responseHandler(res, {
//         data: { estimate_id: id },
//         status: 'success',
//         message: 'Estimate deleted successfully',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       await transaction.rollback();
//       Logger.error(`Error deleting estimate: ${error.message}`, { stack: error.stack });
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Error deleting estimate',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     Logger.error(`Critical error deleting estimate: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const permanentlyDeleteEstimateWithItemsAndLedger = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const transaction = await models.sequelize.transaction();

//     try {
//       // Check if the estimate exists
//       const estimate = await Estimate.findByPk(id, { transaction });
//       if (!estimate) {
//         await transaction.rollback();
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Estimate not found',
//           statusCode: 404,
//           error: 'Estimate not found',
//         });
//       }

//       // Permanently delete the exchange products first (due to foreign key constraints)
//       await ExchangeProduct.destroy({
//         where: { estimate_id: id },
//         transaction,
//       });

//       // Permanently delete the credit ledger entries
//       await CreditLedger.destroy({
//         where: { reference_id: id, reference_type: 'Estimate' },
//         transaction,
//       });

//       // Permanently delete the estimate items
//       await EstimateItem.destroy({
//         where: { estimate_id: id },
//         transaction,
//       });

//       // Finally, permanently delete the estimate
//       await Estimate.destroy({
//         where: { estimate_id: id },
//         transaction,
//       });

//       await transaction.commit();
//       return responseHandler(res, {
//         data: { estimate_id: id },
//         status: 'success',
//         message: 'Estimate permanently deleted',
//         statusCode: 200,
//         error: null,
//       });
//     } catch (error) {
//       await transaction.rollback();
//       Logger.error(`Error permanently deleting estimate: ${error.message}`, { stack: error.stack });
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Error permanently deleting estimate',
//         statusCode: 500,
//         error: error.message,
//       });
//     }
//   } catch (error) {
//     Logger.error(`Critical error permanently deleting estimate: ${error.message}`, { stack: error.stack });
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
//         message: 'Please provide at least 2 digits to search',
//         statusCode: 200,
//         error: null,
//       });
//     }

//     const customers = await Customer.findAll({
//       where: {
//         phone: {
//           [Op.like]: `%${phone}%`,
//         },
//         is_deleted: false,
//       },
//       limit: 10,
//     });

//     return responseHandler(res, {
//       data: customers,
//       status: 'success',
//       message: 'Customers retrieved successfully',
//       statusCode: 200,
//       error: null,
//     });
//   } catch (error) {
//     Logger.error(`Error searching customers: ${error.message}`, { stack: error.stack });
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Error searching customers',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// module.exports = {
//   getStoreNameById,
//   createEstimateWithItemsAndLedger,
//   getNextEstimateNumber,
//   checkInventoryAvailability,
//   getAllRateMasters,
//   updateEstimateWithItemsAndLedger,
//   getAllEstimatesWithCustomers,
//   getEstimateWithCustomerById,
//   getEstimateById,
//   deleteEstimateWithItemsAndLedger,
//   permanentlyDeleteEstimateWithItemsAndLedger,
//   searchCustomersByPhone,
// }; 


'use strict';

const { responseHandler, Logger } = require('../utils');
const models = require('../models');
const { Op } = require('sequelize');  
const { Customer, Store, RateMaster, Category, ExchangeProduct, EmployeeMaster, Inventory, InventorySettings, Product } = require('../models');
const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../models');

// Get model references, with fallbacks for each model
const Estimate = models.Estimate || null;
const EstimateItem = models.EstimateItem || null;
const CreditLedger = models.CreditLedger || null;
const { round2, addStock, stampHuid } = require('../utils/billing');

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

const createEstimateWithItemsAndLedger = async (req, res) => {
  try {
    // Check if models are defined
    if (!Estimate || !EstimateItem || !CreditLedger || !ExchangeProduct || !InventorySettings || !Inventory || !Product) {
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
      const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

      // Validate input data
      if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Estimate and estimate items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Enhanced validation for required estimate fields with explicit store_id check
      if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required estimate fields',
          statusCode: 400,
          error: 'Invalid estimate data',
        });
      }

      // Explicit validation for store_id
      if (!estimate.store_id || estimate.store_id === '' || isNaN(parseInt(estimate.store_id))) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Valid store_id is required',
          statusCode: 400,
          error: 'Missing or invalid store_id',
        });
      }

      // Fetch inventory settings for the store
      const inventorySettings = await InventorySettings.findOne({
        where: { store_id: parseInt(estimate.store_id), is_deleted: false },
        transaction,
      });

      if (!inventorySettings) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Inventory settings not found for the specified store',
          statusCode: 400,
          error: 'Missing inventory settings',
        });
      }

      // Validate inventory for each estimate item
      for (const item of estimate_items) {
        if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Invalid product_id or quantity in estimate items',
            statusCode: 400,
            error: 'Invalid estimate item data',
          });
        }

        // Determine sort order based on inventory_stock_type
        const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
        
        // Get the product to check if it's a seconds product
        const product = await Product.findByPk(item.product_id, { transaction });
        
        const inventoryRecords = await Inventory.findAll({
          where: {
            store_id: parseInt(estimate.store_id),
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
            message: `No available inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
            statusCode: 400,
            error: 'Insufficient inventory',
          });
        }

        // Check if total available quantity is sufficient
        const totalAvailable = inventoryRecords.reduce((sum, record) => sum + record.available_quantity, 0);
        if (totalAvailable < item.quantity) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
            statusCode: 400,
            error: 'Insufficient inventory',
          });
        }
      }

      // Validate initial_payment for credit estimates
      if (estimate.is_credit) {
        if (estimate.initial_payment === undefined || estimate.initial_payment === null || isNaN(parseFloat(estimate.initial_payment)) || parseFloat(estimate.initial_payment) < 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Valid initial_payment is required for credit estimates',
            statusCode: 400,
            error: 'Invalid initial_payment',
          });
        }
      }

      // Prepare estimate data with model-appropriate fields
      const estimateData = {
        ...estimate,
        // Use estimate_number instead of invoice_id
        estimate_number: estimate.invoice_id || `est-${Date.now().toString().substring(9)}`, 
        store_id: parseInt(estimate.store_id),
        status: 'Active', // Set default status
        validity_days: 30, // Set default validity days
        expiry_date: new Date(new Date().setDate(new Date().getDate() + 30)), // Set expiry date to 30 days from now
        created_by,
        updated_by,
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Log the data before creation for debugging
      console.log('Estimate data before creation:', estimateData);
      Logger.info(`Attempting to create estimate with data: ${JSON.stringify(estimateData)}`);

      // Step 1: Create the Estimate record with explicit error handling
      let estimateRecord;
      try {
        estimateRecord = await Estimate.create(estimateData, { transaction });
        console.log(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
        Logger.info(`Created estimate with estimate_number: ${estimateRecord.estimate_number}`);
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError' && error.fields.estimate_number) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Failed to generate unique estimate number. Please try again.',
            statusCode: 500,
            error: 'Estimate number conflict',
          });
        }
        if (error.message.includes("Field 'store_id' doesn't have a default value")) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Store ID is required and must be valid',
            statusCode: 400,
            error: 'Missing or invalid store_id',
          });
        }
        throw error;
      }

      // Step 2: Create EstimateItem records (singular not plural), with each product's HUID
      const stampedItems = await stampHuid(estimate_items, transaction);
      try {
        for (const item of stampedItems) {
          await EstimateItem.create({
            estimate_id: estimateRecord.estimate_id,
            ...item,
            created_by,
            updated_by,
            created_at: new Date(),
            updated_at: new Date(),
          }, { transaction });
        }
        Logger.info(`Created ${estimate_items.length} estimate items for estimate_id: ${estimateRecord.estimate_id}`);
      } catch (error) {
        throw error;
      }

      // Step 3: Update inventory for each estimate item
      for (const item of estimate_items) {
        const sortOrder = inventorySettings.inventory_stock_type === 1 ? 'DESC' : 'ASC';
        
        // Get the product to check if it's a seconds product
        const product = await Product.findByPk(item.product_id, { transaction });
        
        const inventoryRecords = await Inventory.findAll({
          where: {
            store_id: estimateRecord.store_id,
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

      // Step 4: Create CreditLedger record if it's a credit estimate
      if (estimate.is_credit) {
        try {
          await CreditLedger.create({
            reference_id: estimateRecord.estimate_id,
            reference_type: 'Estimate',
            customer_id: estimate.customer_id,
            store_id: parseInt(estimate.store_id), // Needed for CreditLedger
            total_amount: estimate.final_amount,
            paid_amount: estimate.initial_payment || 0,
            balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
            due_amount:estimate.final_amount,
            payment_date: new Date(),
            payment_mode: estimate.payment_mode,
            created_by,
            updated_by,
            created_at: new Date(),
            updated_at: new Date(),
          }, { transaction });
          Logger.info(`Created credit ledger for estimate_id: ${estimateRecord.estimate_id}`);
        } catch (error) {
          throw error;
        }
      }

      // Step 5: Create Exchange Products if any
      if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
        try {
          for (const exchangeProduct of exchange_products) {
            await ExchangeProduct.create({
              ...exchangeProduct,
              estimate_id: estimateRecord.estimate_id,
              sale_id: null,
              created_by,
              updated_by,
              created_at: new Date(),
              updated_at: new Date(),
            }, { transaction });
          }
          Logger.info(`Created ${exchange_products.length} exchange products for estimate_id: ${estimateRecord.estimate_id}`);
        } catch (error) {
          throw error;
        }
      }

      // Commit the transaction
      await transaction.commit();
      Logger.info(`Estimate with ID ${estimateRecord.estimate_id} created successfully with all related records`);

      return responseHandler(res, {
        data: {
          estimate_id: estimateRecord.estimate_id,
          estimate_number: estimateRecord.estimate_number,
        },
        status: 'success',
        message: 'Estimate created successfully',
        statusCode: 201,
        error: null,
      });
    } catch (error) {
      // Rollback the transaction in case of any error
      await transaction.rollback();
      Logger.error(`Error creating estimate: ${error.message}`, { stack: error.stack });
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Error creating estimate',
        statusCode: 500,
        error: error.message,
      });
    }
  } catch (error) {
    Logger.error(`Critical error creating estimate: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getNextEstimateNumber = async (req, res) => {
    try {
      // Find the latest estimate ordered by estimate_id
      const lastEstimate = await Estimate.findOne({
        order: [['estimate_id', 'DESC']],
        attributes: ['estimate_number']
      });
  
      let nextNumber = 1;
      if (lastEstimate && lastEstimate.estimate_number) {
        const lastNumber = parseInt(lastEstimate.estimate_number.split('-')[1], 10);
        if (!isNaN(lastNumber)) {
          nextNumber = lastNumber + 1;
        }
      }
  
      const nextEstimateNumber = `EST-${String(nextNumber).padStart(4, '0')}`;
      
      return res.status(200).json({
        success: true,
        data: {
          next_invoice_id: nextEstimateNumber
        }
      });
    } catch (error) {
      console.error('Error fetching next estimate number:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };

const checkInventoryAvailability = async (req, res) => {
  try {
    return responseHandler(res, {
      data: {},
      status: 'success',
      message: 'Inventory check not required for estimates',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error checking inventory: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error checking inventory',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getAllRateMasters = async (req, res) => {
  try {
    const rateMasters = await RateMaster.findAll({
      where: {
        is_deleted: false,
      },
      order: [['created_at', 'DESC']],
    });

    return responseHandler(res, {
      data: rateMasters,
      status: 'success',
      message: 'Rate masters retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error retrieving rate masters: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error retrieving rate masters',
      statusCode: 500,
      error: error.message,
    });
  }
};

const updateEstimateWithItemsAndLedger = async (req, res) => {
  try {
    // Start a new transaction
    const transaction = await models.sequelize.transaction();

    try {
      const { id } = req.params;
      const { estimate, estimate_items, exchange_products, created_by, updated_by } = req.body;

      // Validate input data
      if (!estimate || !estimate_items || !Array.isArray(estimate_items) || estimate_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Estimate and estimate items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Check if the estimate exists
      const estimateRecord = await Estimate.findByPk(id);
      if (!estimateRecord) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: `Estimate with ID ${id} not found`,
          statusCode: 404,
          error: 'Estimate not found',
        });
      }

      // Validate required estimate fields
      if (!estimate.customer_id || !estimate.employee_id || !estimate.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required estimate fields',
          statusCode: 400,
          error: 'Invalid estimate data',
        });
      }

      // Fetch inventory settings for the store
      const inventorySettings = await InventorySettings.findOne({
        where: { store_id: parseInt(estimate.store_id), is_deleted: false },
        transaction,
      });

      if (!inventorySettings) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Inventory settings not found for the specified store',
          statusCode: 400,
          error: 'Missing inventory settings',
        });
      }

      // Converted / cancelled estimates are closed
      const current = await Estimate.findByPk(id, { transaction });
      if (current && ['Converted', 'Cancelled'].includes(current.status)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: `This estimate is ${current.status.toLowerCase()} and can no longer be edited`,
          statusCode: 400,
          error: 'Estimate closed',
        });
      }

      // Step 1: Update the estimate record
      await Estimate.update(
        {
          customer_id: estimate.customer_id,
          store_id: parseInt(estimate.store_id),
          employee_id: estimate.employee_id,
          estimate_date: new Date(estimate.estimate_date),
          total_amount: parseFloat(estimate.total_amount),
          discount_amount: parseFloat(estimate.discount_amount),
          final_amount: parseFloat(estimate.final_amount),
          payment_mode: estimate.payment_mode,
          is_credit: estimate.is_credit,
          initial_payment: estimate.is_credit ? parseFloat(estimate.initial_payment || 0) : 0,
          validity_days: estimate.validity_days,
          status: ['Active', 'Expired'].includes(estimate.status) ? estimate.status : 'Active',
          round_off: round2(estimate.round_off),
          expiry_date: estimate.expiry_date,
          notes: estimate.notes,
          updated_by,
          updated_at: new Date(),
        },
        {
          where: { estimate_id: id },
          transaction,
        }
      );

      // Step 2: Fetch existing estimate items to restore inventory
      const existingEstimateItems = await EstimateItem.findAll({
        where: { estimate_id: id },
        transaction,
      });

      // Step 3: Handle inventory changes and update estimate items
      for (const item of estimate_items) {
        if (!item.product_id || !item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Invalid product_id or quantity in estimate items',
            statusCode: 400,
            error: 'Invalid estimate item data',
          });
        }

        // Get the product to check if it's a seconds product
        const product = await Product.findByPk(item.product_id, { transaction });

        // Find the existing item to compare quantities
        const existingItem = existingEstimateItems.find(existingItem => existingItem.product_id === item.product_id);
         
        if (existingItem) {
          // Calculate the difference in quantity
          const quantityDifference = item.quantity - existingItem.quantity;
          
          if (quantityDifference !== 0) {
            const inventoryRecords = await Inventory.findAll({
              where: {
                store_id: parseInt(estimate.store_id),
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
                  message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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
              const quantityToRestore = existingItem.quantity - item.quantity; // This is the actual difference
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
              store_id: parseInt(estimate.store_id),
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
              message: `Insufficient inventory for product_id: ${item.product_id} in store_id: ${estimate.store_id}`,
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

      // Step 3b: Lines removed from the estimate go back into stock
      const keptProductIds = new Set(estimate_items.map((i) => parseInt(i.product_id, 10)));
      for (const oldItem of existingEstimateItems) {
        if (!keptProductIds.has(parseInt(oldItem.product_id, 10))) {
          await addStock({
            store_id: parseInt(estimate.store_id),
            product_id: oldItem.product_id,
            quantity: oldItem.quantity,
            user_id: updated_by,
          }, transaction);
        }
      }

      // Step 4: Update EstimateItem records
      await EstimateItem.destroy({
        where: { estimate_id: id },
        transaction,
      });

      for (const item of await stampHuid(estimate_items, transaction)) {
        await EstimateItem.create(
          {
            estimate_id: id,
            ...item,
            created_by,
            updated_by,
            created_at: new Date(),
            updated_at: new Date(),
          },
          { transaction }
        );
      }

      // Step 5: Update CreditLedger if it's a credit estimate
      if (estimate.is_credit) {
        const creditLedger = await CreditLedger.findOne({
          where: {
            reference_id: id,
            reference_type: 'Estimate',
          },
          transaction,
        });

        if (creditLedger) {
          // Update existing credit ledger
          await CreditLedger.update(
            {
              total_amount: estimate.final_amount,
              paid_amount: estimate.initial_payment || 0,
              balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
              due_amount: estimate.final_amount,
              payment_mode: estimate.payment_mode,
              updated_by,
              updated_at: new Date(),
            },
            {
              where: {
                reference_id: id,
                reference_type: 'Estimate',
              },
              transaction,
            }
          );
        } else {
          // Create new credit ledger if it doesn't exist
          await CreditLedger.create(
            {
              reference_id: id,
              reference_type: 'Estimate',
              store_id: parseInt(estimate.store_id),
              customer_id: estimate.customer_id,
              total_amount: estimate.final_amount,
              paid_amount: estimate.initial_payment || 0,
              balance_amount: estimate.final_amount - (estimate.initial_payment || 0),
              due_amount: estimate.final_amount,
              payment_date: new Date(),
              payment_mode: estimate.payment_mode,
              created_by,
              updated_by,
              created_at: new Date(),
              updated_at: new Date(),
            },
            { transaction }
          );
        }
      } else {
        // Delete any existing credit ledger if it's not a credit estimate anymore
        await CreditLedger.destroy({
          where: {
            reference_id: id,
            reference_type: 'Estimate',
          },
          transaction,
        });
      }

      // Step 6: Handle Exchange Products
      await ExchangeProduct.destroy({
        where: { estimate_id: id },
        transaction,
      });

      if (exchange_products && Array.isArray(exchange_products) && exchange_products.length > 0) {
        for (const exchangeProduct of exchange_products) {
          await ExchangeProduct.create(
            {
              ...exchangeProduct,
              estimate_id: id,
              sale_id: null,
              created_by,
              updated_by,
              created_at: new Date(),
              updated_at: new Date(),
            },
            { transaction }
          );
        }
      }

      // Commit the transaction
      await transaction.commit();

      return responseHandler(res, {
        data: { estimate_id: id },
        status: 'success',
        message: 'Estimate updated successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      // Rollback the transaction in case of any error
      await transaction.rollback();
      Logger.error(`Error updating estimate: ${error.message}`, { stack: error.stack });
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Error updating estimate',
        statusCode: 500,
        error: error.message,
      });
    }
  } catch (error) {
    Logger.error(`Critical error updating estimate: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getAllEstimatesWithCustomers = async (req, res) => {
  try {
    const estimates = await Estimate.findAll({
      include: [
        {
          model: Customer,
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return responseHandler(res, {
      data: estimates,
      status: 'success',
      message: 'Estimates retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error retrieving estimates: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error retrieving estimates',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getEstimateWithCustomerById = async (req, res) => {
  try {
    const { estimate_id } = req.params;
    const estimate = await Estimate.findOne({
      where: { estimate_id },
      include: [
        {
          model: Customer,
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
        },
      ],
    });

    if (!estimate) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Estimate not found',
        statusCode: 404,
        error: 'Estimate not found',
      });
    }

    return responseHandler(res, {
      data: estimate,
      status: 'success',
      message: 'Estimate retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error retrieving estimate',
      statusCode: 500,
      error: error.message,
    });
  }
};

const getEstimateById = async (req, res) => {
  try {
    const { estimate_id } = req.params;
    
    // First get the estimate without problematic associations
    const estimate = await Estimate.findOne({
      where: { estimate_id },
      include: [
        {
          model: EstimateItem,
          attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] },
        },
        {
          model: Customer,
          attributes: ['customer_id', 'name', 'phone', 'email', 'address', 'pan_number', 'gstin', 'state'],
        },
      ],
    });

    if (!estimate) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Estimate not found',
        statusCode: 404,
        error: 'Estimate not found',
      });
    }

    // Get credit ledger separately
    let creditLedger = null;
    if (estimate.is_credit) {
      creditLedger = await CreditLedger.findOne({
        where: { 
          reference_id: estimate_id,
          reference_type: 'Estimate'
        }
      });
    }

    // Get exchange products separately
    const exchangeProducts = await ExchangeProduct.findAll({
      where: { 
        estimate_id: estimate_id,
        is_deleted: false
      },
      attributes: { exclude: ['created_at', 'updated_at', 'created_by', 'updated_by'] }
    });

    // Map estimate_number to invoice_id for frontend compatibility
    const responseData = {
      ...estimate.toJSON(),
      invoice_id: estimate.estimate_number,
      // Add CreditLedger manually if found
      CreditLedger: creditLedger ? [creditLedger] : [],
      // Add ExchangeProduct manually
      ExchangeProduct: exchangeProducts || []
    };

    return responseHandler(res, {
      data: responseData,
      status: 'success',
      message: 'Estimate retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error retrieving estimate: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error retrieving estimate',
      statusCode: 500,
      error: error.message,
    });
  }
};

const deleteEstimateWithItemsAndLedger = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await models.sequelize.transaction();

    try {
      // Check if the estimate exists
      const estimate = await Estimate.findByPk(id, { transaction });
      if (!estimate) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Estimate not found',
          statusCode: 404,
          error: 'Estimate not found',
        });
      }

      if (estimate.status === 'Cancelled') {
        await transaction.rollback();
        return responseHandler(res, {
          data: null, status: 'error', message: 'This estimate is already cancelled', statusCode: 400, error: 'Already cancelled',
        });
      }
      if (estimate.status === 'Converted') {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'This estimate was converted into a sale. Cancel the sale invoice instead.',
          statusCode: 400,
          error: 'Estimate converted',
        });
      }

      // Estimates hold stock, so cancelling puts the pieces back
      const heldItems = await EstimateItem.findAll({ where: { estimate_id: id }, transaction });
      for (const item of heldItems) {
        await addStock({ store_id: estimate.store_id, product_id: item.product_id, quantity: item.quantity }, transaction);
      }

      const reason = String((req.body && req.body.reason) || '').trim();
      await Estimate.update(
        {
          status: 'Cancelled',
          cancel_reason: reason ? reason.slice(0, 1000) : null,
          updated_at: new Date(),
        },
        {
          where: { estimate_id: id },
          transaction,
        }
      );

      // Delete any credit ledger entries
      await CreditLedger.update(
        {
          is_deleted: true,
          updated_at: new Date(),
        },
        {
          where: { reference_id: id, reference_type: 'Estimate' },
          transaction,
        }
      );

      // Soft delete any exchange products
      await ExchangeProduct.update(
        {
          is_deleted: true,
          updated_at: new Date(),
        },
        {
          where: { estimate_id: id },
          transaction,
        }
      );

      await transaction.commit();
      return responseHandler(res, {
        data: { estimate_id: id },
        status: 'success',
        message: 'Estimate deleted successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      await transaction.rollback();
      Logger.error(`Error deleting estimate: ${error.message}`, { stack: error.stack });
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Error deleting estimate',
        statusCode: 500,
        error: error.message,
      });
    }
  } catch (error) {
    Logger.error(`Critical error deleting estimate: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};

const permanentlyDeleteEstimateWithItemsAndLedger = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await models.sequelize.transaction();

    try {
      // Check if the estimate exists
      const estimate = await Estimate.findByPk(id, { transaction });
      if (!estimate) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Estimate not found',
          statusCode: 404,
          error: 'Estimate not found',
        });
      }

      // An active estimate still holds stock: release it first
      if (estimate.status === 'Active' || estimate.status === 'Expired') {
        const heldItems = await EstimateItem.findAll({ where: { estimate_id: id }, transaction });
        for (const item of heldItems) {
          await addStock({ store_id: estimate.store_id, product_id: item.product_id, quantity: item.quantity }, transaction);
        }
      }

      // Permanently delete the exchange products first (due to foreign key constraints)
      await ExchangeProduct.destroy({
        where: { estimate_id: id },
        transaction,
      });

      // Permanently delete the credit ledger entries
      await CreditLedger.destroy({
        where: { reference_id: id, reference_type: 'Estimate' },
        transaction,
      });

      // Permanently delete the estimate items
      await EstimateItem.destroy({
        where: { estimate_id: id },
        transaction,
      });

      // Finally, permanently delete the estimate
      await Estimate.destroy({
        where: { estimate_id: id },
        transaction,
      });

      await transaction.commit();
      return responseHandler(res, {
        data: { estimate_id: id },
        status: 'success',
        message: 'Estimate permanently deleted',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      await transaction.rollback();
      Logger.error(`Error permanently deleting estimate: ${error.message}`, { stack: error.stack });
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Error permanently deleting estimate',
        statusCode: 500,
        error: error.message,
      });
    }
  } catch (error) {
    Logger.error(`Critical error permanently deleting estimate: ${error.message}`, { stack: error.stack });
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
        message: 'Please provide at least 2 digits to search',
        statusCode: 200,
        error: null,
      });
    }

    const customers = await Customer.findAll({
      where: {
        phone: {
          [Op.like]: `%${phone}%`,
        },
        is_deleted: false,
      },
      limit: 10,
    });

    return responseHandler(res, {
      data: customers,
      status: 'success',
      message: 'Customers retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    Logger.error(`Error searching customers: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Error searching customers',
      statusCode: 500,
      error: error.message,
    });
  }
};

/**
 * Turn an estimate into a GST sale invoice.
 * The estimate already holds the stock, so no stock moves here. GST is (re)applied to each
 * line at `gst_percentage` (default 3%), credit dues move over to the new invoice and the
 * estimate is marked Converted.
 * POST /estimates/:id/convert  body: { gst_percentage?, is_interstate? }
 */
const convertEstimateToSale = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const gstPct = req.body && req.body.gst_percentage !== undefined ? parseFloat(req.body.gst_percentage) : 3;
  const isInterstate = !!(req.body && req.body.is_interstate);
  const userId = (req.user && (req.user.employee_id || req.user.id)) || null;
  if (isNaN(id) || isNaN(gstPct) || gstPct < 0 || gstPct > 28) {
    return responseHandler(res, {
      data: null, status: 'error', message: 'Invalid estimate or GST rate', statusCode: 400, error: 'Invalid input',
    });
  }

  const { gstSplit, savePayments, PAYMENT_MODES } = require('../utils/billing');
  const transaction = await models.sequelize.transaction();
  try {
    const estimate = await Estimate.findByPk(id, { include: [{ model: EstimateItem }], transaction });
    if (!estimate) {
      await transaction.rollback();
      return responseHandler(res, { data: null, status: 'error', message: 'Estimate not found', statusCode: 404, error: 'Not found' });
    }
    if (estimate.status !== 'Active' && estimate.status !== 'Expired') {
      await transaction.rollback();
      return responseHandler(res, {
        data: null, status: 'error', message: `This estimate is already ${estimate.status.toLowerCase()}`, statusCode: 400, error: 'Estimate closed',
      });
    }

    const lines = (estimate.EstimateItems || []).map((it) => {
      const qty = parseInt(it.quantity, 10) || 1;
      // gst_amount is per piece, item_price is for the whole line
      const taxable = round2((parseFloat(it.item_price) || 0) - (parseFloat(it.gst_amount) || 0) * qty);
      const lineGstTotal = round2((taxable * gstPct) / 100);
      const gstAmount = round2(lineGstTotal / qty);
      return {
        product_id: it.product_id,
        store_id: estimate.store_id,
        hsn_code: it.hsn_code,
        huid: it.huid,
        weight: it.weight,
        purity_percentage: it.purity_percentage || 0,
        fine_weight: it.fine_weight || 0,
        rate_per_gram: it.rate_per_gram || 0,
        stone_charges: it.stone_charges || 0,
        stone_weight: 0,
        net_weight: it.weight,
        value_added: it.wastage_percentage || 0,
        gst_percentage: gstPct,
        gst_amount: gstAmount,
        item_price: round2(taxable + lineGstTotal),
        quantity: qty,
      };
    });
    if (!lines.length) {
      await transaction.rollback();
      return responseHandler(res, { data: null, status: 'error', message: 'Estimate has no items', statusCode: 400, error: 'Empty estimate' });
    }

    const total = round2(lines.reduce((t, l) => t + l.item_price, 0));
    // Keep the estimate's own deductions (discount + exchange) on the invoice
    const deductions = round2((parseFloat(estimate.total_amount) || 0) - (parseFloat(estimate.final_amount) || 0));
    const unrounded = round2(total - deductions);
    const finalAmount = Math.round(unrounded);

    const sale = await models.Sale.create({
      invoice_id: `TMP-${Date.now()}`,
      customer_id: estimate.customer_id,
      store_id: estimate.store_id,
      employee_id: userId || estimate.employee_id,
      sale_date: new Date(),
      total_amount: total,
      discount_amount: estimate.discount_amount || 0,
      final_amount: finalAmount,
      round_off: round2(finalAmount - unrounded),
      payment_mode: estimate.payment_mode || 'Cash',
      is_credit: !!estimate.is_credit,
      is_interstate: isInterstate,
      ...gstSplit(lines, isInterstate),
      status: 'Active',
      estimate_id: estimate.estimate_id,
      created_by: userId,
      updated_by: userId,
      created_at: new Date(),
      updated_at: new Date(),
    }, { transaction });

    await models.SaleItems.bulkCreate(lines.map((l) => ({
      ...l,
      sale_id: sale.sale_id,
      created_by: userId,
      updated_by: userId,
      created_at: new Date(),
      updated_at: new Date(),
    })), { transaction });

    // Exchange items and credit dues follow the bill
    await ExchangeProduct.update({ sale_id: sale.sale_id }, { where: { estimate_id: id }, transaction });
    await CreditLedger.update(
      { reference_type: 'Sale', reference_id: sale.sale_id, updated_at: new Date() },
      { where: { reference_type: 'Estimate', reference_id: id }, transaction },
    );
    if (!estimate.is_credit && PAYMENT_MODES.includes(estimate.payment_mode)) {
      await savePayments({
        reference_type: 'Sale',
        reference_id: sale.sale_id,
        store_id: sale.store_id,
        payments: [{ payment_mode: estimate.payment_mode, amount: finalAmount }],
        user_id: userId,
      }, transaction);
    }

    await require('../utils/loyalty').awardForSale(sale, userId, transaction);

    await estimate.update({
      status: 'Converted',
      converted_sale_id: sale.sale_id,
      updated_by: userId,
      updated_at: new Date(),
    }, { transaction });

    await transaction.commit();
    return responseHandler(res, {
      data: { sale_id: sale.sale_id, invoice_id: sale.invoice_id, estimate_id: id },
      status: 'success',
      message: `Estimate converted to invoice ${sale.invoice_id}`,
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    await transaction.rollback();
    Logger.error(`Error converting estimate ${id}: ${error.message}`, { stack: error.stack });
    return responseHandler(res, {
      data: null, status: 'error', message: 'Could not convert the estimate', statusCode: 500, error: error.message,
    });
  }
};

module.exports = {
  convertEstimateToSale,
  getStoreNameById,
  createEstimateWithItemsAndLedger,
  getNextEstimateNumber,
  checkInventoryAvailability,
  getAllRateMasters,
  updateEstimateWithItemsAndLedger,
  getAllEstimatesWithCustomers,
  getEstimateWithCustomerById,
  getEstimateById,
  deleteEstimateWithItemsAndLedger,
  permanentlyDeleteEstimateWithItemsAndLedger,
  searchCustomersByPhone,
}; 