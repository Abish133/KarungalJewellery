'use strict';

const { responseHandler, Logger } = require('../utils');
const models = require('../models');
const { Op } = require('sequelize');  // Import Op directly from sequelize

// Get model references, with fallbacks for each model
const Purchase = models.Purchase || null;
const PurchaseItem = models.PurchaseItem || null; 
const CreditLedger = models.CreditLedger || null;
const { addStock, removeStock } = require('../utils/billing');

/** Pieces per product on purchase lines that are linked to a product. */
const linkedQuantities = (items) => {
  const map = new Map();
  for (const item of items || []) {
    const pid = parseInt(item.product_id, 10);
    if (!pid) continue;
    map.set(pid, (map.get(pid) || 0) + (parseInt(item.quantity, 10) || 0));
  }
  return map;
};

/** Move stock by the difference between the old and new linked lines of a purchase. */
const applyPurchaseStock = async (storeId, oldItems, newItems, userId, transaction) => {
  const before = linkedQuantities(oldItems);
  const after = linkedQuantities(newItems);
  const ids = new Set([...before.keys(), ...after.keys()]);
  for (const pid of ids) {
    const delta = (after.get(pid) || 0) - (before.get(pid) || 0);
    if (delta > 0) await addStock({ store_id: storeId, product_id: pid, quantity: delta, user_id: userId }, transaction);
    if (delta < 0) await removeStock({ store_id: storeId, product_id: pid, quantity: -delta }, transaction);
  }
};

const createPurchaseWithItemsAndLedger = async (req, res) => {
  try {
    if (!Purchase || !PurchaseItem || !CreditLedger) {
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
      const { purchase, purchase_items, credit_ledger, created_by, updated_by } = req.body;

      if (!purchase || !purchase_items || !Array.isArray(purchase_items) || purchase_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Purchase and purchase items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      if (!purchase.vendor_id || !purchase.store_id || !purchase.employee_id || !purchase.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required purchase fields',
          statusCode: 400,
          error: 'Invalid purchase data',
        });
      }

      const purchaseRecord = await Purchase.create(
        {
          ...purchase,
          created_by,
          updated_by,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      console.log(`Created a new purchase record: ${JSON.stringify(purchaseRecord)}`);
      Logger.info(`Created a new purchase record: ${JSON.stringify(purchaseRecord)}`);

      const purchaseItems = purchase_items.map((item) => ({
        ...item,
        purchase_id: purchaseRecord.purchase_id,
        created_by,
        updated_by,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      const purchaseItemRecords = await PurchaseItem.bulkCreate(purchaseItems, { transaction });

      // Lines linked to a product add their pieces to that store's stock
      await applyPurchaseStock(parseInt(purchase.store_id, 10), [], purchase_items, created_by, transaction);

      console.log(`Created ${purchaseItemRecords.length} purchase items`);
      Logger.info(`Created ${purchaseItemRecords.length} purchase items`);

      if (purchase.is_credit && credit_ledger) {
        // Use credit_ledger data from the request body
        const creditLedgerData = {
          store_id: credit_ledger.store_id || purchase.store_id,
          reference_type: 'Purchase',
          reference_id: purchaseRecord.purchase_id,
          vendor_id: credit_ledger.vendor_id || purchase.vendor_id,
          customer_id: null,
          due_amount: credit_ledger.due_amount || purchase.final_amount,
          paid_amount: credit_ledger.paid_amount || 0,
          balance_amount: credit_ledger.balance_amount || (credit_ledger.due_amount || purchase.final_amount) - (credit_ledger.paid_amount || 0),
          payment_date: credit_ledger.payment_date || null,
          created_by,
          updated_by,
          created_at: new Date(),
          updated_at: new Date(),
          is_deleted: false,
        };

        const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });

        console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
        Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
      }

      await transaction.commit();

      const finalPurchase = await Purchase.findOne({
        where: { purchase_id: purchaseRecord.purchase_id },
        include: [{ model: PurchaseItem, as: 'PurchaseItems' }],
      });

      return responseHandler(res, {
        data: finalPurchase,
        status: 'success',
        message: 'Purchase, purchase items, and credit ledger created successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error creating purchase with items and ledger: ${error.message}`);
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
    console.error(`Error creating purchase with items and ledger: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.statusCode ? error.message : 'Internal server error',
      statusCode: error.statusCode || 500,
      error: error.message,
    });
  }
};

const updatePurchaseWithItemsAndLedger = async (req, res) => {
  try {
    // Check if models are defined
    if (!Purchase || !PurchaseItem || !CreditLedger) {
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
    
    const transaction = await models.sequelize.transaction();
    
    try {
      const { id } = req.params;
      const parsed_purchase_id = parseInt(id, 10);
      if (await require('./purchaseReturnsController').hasReturns(parsed_purchase_id, transaction)) {
        await transaction.rollback();
        return responseHandler(res, { data: null, status: 'error', message: 'Goods from this purchase were returned (debit note). It can no longer be edited or deleted.', statusCode: 400, error: 'Purchase has returns' });
      }
      if (isNaN(parsed_purchase_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid purchase ID',
          statusCode: 400,
          error: 'Purchase ID must be a number',
        });
      }
      const { purchase, purchase_items, credit_ledger, created_by, updated_by } = req.body;

      // Validate input
      if (!parsed_purchase_id || !purchase || !purchase_items || !Array.isArray(purchase_items) || purchase_items.length === 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Purchase ID, purchase, and purchase items are required',
          statusCode: 400,
          error: 'Invalid input',
        });
      }

      // Validate required purchase fields
      if (!purchase.vendor_id || !purchase.store_id || !purchase.employee_id || !purchase.final_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Missing required purchase fields',
          statusCode: 400,
          error: 'Invalid purchase data',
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

      // Validate credit_ledger if is_credit is true
      if (purchase.is_credit && (!credit_ledger || !credit_ledger.store_id || !credit_ledger.vendor_id || !credit_ledger.due_amount)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Credit ledger data is required when purchase is on credit',
          statusCode: 400,
          error: 'Invalid credit ledger data',
        });
      }

      // Step 1: Find and update the Purchase record
      const existingPurchase = await Purchase.findByPk(parsed_purchase_id, { transaction });
      if (!existingPurchase) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Purchase not found',
          statusCode: 404,
          error: 'Purchase not found',
        });
      }

      await existingPurchase.update(
        {
          ...purchase,
          created_by,
          created_at: new Date(),
          updated_by,
          updated_at: new Date(),
        },
        { transaction }
      );

      console.log(`Updated purchase record: ${JSON.stringify(existingPurchase)}`);
      Logger.info(`Updated purchase record: ${JSON.stringify(existingPurchase)}`);

      // Step 1b: Adjust stock for lines linked to a product (old vs new quantities)
      const oldItems = await PurchaseItem.findAll({ where: { purchase_id: parsed_purchase_id }, transaction });
      await applyPurchaseStock(parseInt(purchase.store_id || existingPurchase.store_id, 10), oldItems, purchase_items, updated_by, transaction);

      // Step 2: Update existing PurchaseItems
      const updatedPurchaseItemIds = [];
      for (const item of purchase_items) {
        if (!item.purchase_item_id) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: 'Purchase item ID is required for each item',
            statusCode: 400,
            error: 'Invalid purchase item data',
          });
        }

        const existingItem = await PurchaseItem.findOne({
          where: {
            purchase_item_id: item.purchase_item_id,
            purchase_id: parsed_purchase_id,
          },
          transaction,
        });

        if (!existingItem) {
          await transaction.rollback();
          return responseHandler(res, {
            data: null,
            status: 'error',
            message: `Purchase item with ID ${item.purchase_item_id} not found for purchase ID ${parsed_purchase_id}`,
            statusCode: 404,
            error: 'Purchase item not found',
          });
        }

        await existingItem.update(
          {
            ...item,
            purchase_id: parsed_purchase_id,
            created_by,
            created_at: new Date(),
            updated_by,
            updated_at: new Date(),
          },
          { transaction }
        );

        updatedPurchaseItemIds.push(item.purchase_item_id);
        console.log(`Updated purchase item: ${JSON.stringify(existingItem)}`);
        Logger.info(`Updated purchase item: ${JSON.stringify(existingItem)}`);
      }

      // Optional: Delete PurchaseItems not included in the request
      // Fix: Use Op imported directly from sequelize
      if (updatedPurchaseItemIds.length > 0) {
        await PurchaseItem.destroy({
          where: {
            purchase_id: parsed_purchase_id,
            purchase_item_id: { [Op.notIn]: updatedPurchaseItemIds },
          },
          transaction,
        });
      }

      // Step 3: Handle CreditLedger entry
      if (purchase.is_credit) {
        const existingCreditLedger = await CreditLedger.findOne({
          where: {
            reference_type: 'Purchase',
            reference_id: parsed_purchase_id,
          },
          transaction,
        });

        const creditLedgerData = {
          store_id: credit_ledger.store_id,
          reference_type: 'Purchase',
          reference_id: parsed_purchase_id,
          vendor_id: credit_ledger.vendor_id,
          customer_id: null,
          due_amount: credit_ledger.due_amount,
          paid_amount: credit_ledger.paid_amount || 0,
          balance_amount: credit_ledger.balance_amount || credit_ledger.due_amount - (credit_ledger.paid_amount || 0),
          payment_date: credit_ledger.payment_date || null,
          created_by,
          updated_by,
          created_at: new Date(),
          updated_at: new Date(),
          is_deleted: false,
        };

        if (existingCreditLedger) {
          // Update existing CreditLedger
          await existingCreditLedger.update(creditLedgerData, { transaction });
          console.log(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
          Logger.info(`Updated credit ledger entry: ${JSON.stringify(existingCreditLedger)}`);
        } else {
          // Create new CreditLedger
          const creditLedgerRecord = await CreditLedger.create(creditLedgerData, { transaction });
          console.log(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
          Logger.info(`Created credit ledger entry: ${JSON.stringify(creditLedgerRecord)}`);
        }
      } else {
        // If not on credit, delete any existing CreditLedger entry
        await CreditLedger.destroy({
          where: {
            reference_type: 'Purchase',
            reference_id: parsed_purchase_id,
          },
          transaction,
        });
        console.log(`Deleted credit ledger entry for purchase_id: ${parsed_purchase_id}`);
        Logger.info(`Deleted credit ledger entry for purchase_id: ${parsed_purchase_id}`);
      }

      // Commit the transaction
      await transaction.commit();

      // Fetch the updated purchase with associated purchase items for response
      const updatedPurchase = await Purchase.findOne({
        where: { purchase_id: parsed_purchase_id },
        include: [{ model: PurchaseItem, as: 'PurchaseItems' }],
      });

      return responseHandler(res, {
        data: updatedPurchase,
        status: 'success',
        message: 'Purchase, purchase items, and credit ledger updated successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error updating purchase with items and ledger: ${error.message}`);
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
    console.error(`Error updating purchase with items and ledger: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.statusCode ? error.message : 'Internal server error',
      statusCode: error.statusCode || 500,
      error: error.message,
    });
  }
};

/**
 * Get all purchases with related information
 */
const getAllPurchases = async (req, res) => {
  try {
    // Check if Purchase model is defined
    if (!Purchase) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Purchase model is not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    const { page = 1, limit = 10, search, sort_by = 'created_at', sort_order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;
    
    // Build where clause for search functionality
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        Sequelize.where(Sequelize.fn('DATE_FORMAT', Sequelize.col('purchase_date'), '%Y-%m-%d'), {
          [Op.like]: `%${search}%`
        }),
        { payment_mode: { [Op.like]: `%${search}%` } }
      ];
    }
    

    
    // Build include array based on available models
    const includeArray = [];
    
    // Show deleted or non-deleted
if (req.query.show_deleted === 'true') {
  whereClause.deleted_at = { [Op.not]: null };
} else {
  whereClause.deleted_at = null;
}

// Associated models:
if (PurchaseItem) {
  includeArray.push({ 
    model: PurchaseItem, 
    as: 'PurchaseItems',
    where: { deleted_at: null }, // fix here
    required: false
  });
}

if (CreditLedger) {
  includeArray.push({
    model: CreditLedger,
    as: 'CreditLedgers',
    where: { 
      reference_type: 'Purchase'
    },
    required: false
  });
}



    const { count, rows } = await Purchase.findAndCountAll({
      where: whereClause,
      include: includeArray,
      order: [[sort_by, sort_order]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true, // This ensures count is distinct by purchase_id
    });

    return responseHandler(res, {
      data: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        purchases: rows,
      },
      status: 'success',
      message: 'Purchases retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    console.error(`Error retrieving purchases: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Failed to retrieve purchases',
      statusCode: 500,
      error: error.message,
    });
  }
};

/**
 * Get purchase by ID with related information
 */
const getPurchaseById = async (req, res) => {
  try {
    // Check if Purchase model is defined
    if (!Purchase) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Purchase model is not defined in the system',
        statusCode: 500,
        error: 'Model configuration error',
      });
    }

    const { id } = req.params;
    const parsed_purchase_id = parseInt(id, 10);
    
    if (isNaN(parsed_purchase_id)) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Invalid purchase ID',
        statusCode: 400,
        error: 'Purchase ID must be a number',
      });
    }

    // Build include array based on available models
    const includeArray = [];
    
    if (PurchaseItem) {
      includeArray.push({ 
        model: PurchaseItem, 
        as: 'PurchaseItems'
      });
    }
    
    if (CreditLedger) {
      includeArray.push({
        model: CreditLedger,
        as: 'CreditLedgers', // Make sure this matches your association definition
        where: { 
          reference_type: 'Purchase',
          reference_id: parsed_purchase_id
        },
        required: false
      });
    }

    const purchase = await Purchase.findOne({
      where: { 
        purchase_id: parsed_purchase_id
      },
      include: includeArray
    });

    if (!purchase) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Purchase not found',
        statusCode: 404,
        error: 'Purchase not found',
      });
    }

    return responseHandler(res, {
      data: purchase,
      status: 'success',
      message: 'Purchase retrieved successfully',
      statusCode: 200,
      error: null,
    });
  } catch (error) {
    console.error(`Error retrieving purchase: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Failed to retrieve purchase',
      statusCode: 500,
      error: error.message,
    });
  }
};

/**
 * Delete purchase, purchase items, and credit ledger entries (soft delete)
 */
const deletePurchaseWithItemsAndLedger = async (req, res) => {
  try {
    if (!Purchase || !PurchaseItem || !CreditLedger) {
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
      const parsed_purchase_id = parseInt(id, 10);
      if (await require('./purchaseReturnsController').hasReturns(parsed_purchase_id, transaction)) {
        await transaction.rollback();
        return responseHandler(res, { data: null, status: 'error', message: 'Goods from this purchase were returned (debit note). It can no longer be edited or deleted.', statusCode: 400, error: 'Purchase has returns' });
      }

      if (isNaN(parsed_purchase_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid purchase ID',
          statusCode: 400,
          error: 'Purchase ID must be a number',
        });
      }

      // Step 1: Find the Purchase record
      const purchase = await Purchase.findByPk(parsed_purchase_id, { transaction });
      if (!purchase) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Purchase not found',
          statusCode: 404,
          error: 'Purchase not found',
        });
      }

      const deletionTimestamp = new Date();

      // Take back the pieces this purchase added to stock (fails if they were already sold)
      const linkedItems = await PurchaseItem.findAll({ where: { purchase_id: parsed_purchase_id }, transaction });
      await applyPurchaseStock(purchase.store_id, linkedItems, [], null, transaction);

      // Step 2: Soft delete the Purchase record
      await Purchase.update(
        {
          deleted_at: deletionTimestamp,
        },
        {
          where: { purchase_id: parsed_purchase_id },
          transaction,
        }
      );

      // Step 3: Soft delete associated PurchaseItems
      await PurchaseItem.update(
        {
          deleted_at: deletionTimestamp,
        },
        {
          where: { purchase_id: parsed_purchase_id },
          transaction,
        }
      );

      // Step 4: Soft delete associated CreditLedger entry
      await CreditLedger.update(
        {
          deleted_at: deletionTimestamp,
        },
        {
          where: {
            reference_type: 'Purchase',
            reference_id: parsed_purchase_id,
          },
          transaction,
        }
      );

      // Commit transaction
      await transaction.commit();

      return responseHandler(res, {
        data: { purchase_id: parsed_purchase_id },
        status: 'success',
        message: 'Purchase, purchase items, and credit ledger deleted successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      await transaction.rollback();
      console.error(`Transaction error: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: error.statusCode ? error.message : 'Internal server error',
        statusCode: error.statusCode || 500,
        error: error.message,
      });
    }
  } catch (error) {
    console.error(`Outer error: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.statusCode ? error.message : 'Internal server error',
      statusCode: error.statusCode || 500,
      error: error.message,
    });
  }
};


/**
 * Permanently delete purchase, purchase items, and credit ledger entries
 */
const permanentlyDeletePurchaseWithItemsAndLedger = async (req, res) => {
  try {
    // Check if models are defined
    if (!Purchase || !PurchaseItem || !CreditLedger) {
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
      const parsed_purchase_id = parseInt(id, 10);
      if (await require('./purchaseReturnsController').hasReturns(parsed_purchase_id, transaction)) {
        await transaction.rollback();
        return responseHandler(res, { data: null, status: 'error', message: 'Goods from this purchase were returned (debit note). It can no longer be edited or deleted.', statusCode: 400, error: 'Purchase has returns' });
      }
    
      if (isNaN(parsed_purchase_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid purchase ID',
          statusCode: 400,
          error: 'Purchase ID must be a number',
        });
      }

      // Step 1: Find the Purchase record
      const purchase = await Purchase.findByPk(parsed_purchase_id, { transaction });
      if (!purchase) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Purchase not found',
          statusCode: 404,
          error: 'Purchase not found',
        });
      }

      // Step 2: Delete associated CreditLedger entry
      await CreditLedger.destroy({
        where: {
          reference_type: 'Purchase',
          reference_id: parsed_purchase_id
        },
        transaction
      });

      console.log(`Permanently deleted credit ledger entry for purchase_id: ${parsed_purchase_id}`);
      Logger.info(`Permanently deleted credit ledger entry for purchase_id: ${parsed_purchase_id}`);

      // Step 3: Delete associated PurchaseItems
      await PurchaseItem.destroy({
        where: { purchase_id: parsed_purchase_id },
        transaction
      });

      console.log(`Permanently deleted purchase items for purchase_id: ${parsed_purchase_id}`);
      Logger.info(`Permanently deleted purchase items for purchase_id: ${parsed_purchase_id}`);

      // Step 4: Delete the Purchase record
      await purchase.destroy({ transaction });

      console.log(`Permanently deleted purchase record: ${parsed_purchase_id}`);
      Logger.info(`Permanently deleted purchase record: ${parsed_purchase_id}`);

      // Commit the transaction
      await transaction.commit();

      return responseHandler(res, {
        data: { purchase_id: parsed_purchase_id },
        status: 'success',
        message: 'Purchase, purchase items, and credit ledger permanently deleted successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error permanently deleting purchase with items and ledger: ${error.message}`);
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
    console.error(`Error permanently deleting purchase with items and ledger: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.statusCode ? error.message : 'Internal server error',
      statusCode: error.statusCode || 500,
      error: error.message,
    });
  }
};

module.exports = {
  createPurchaseWithItemsAndLedger,
  updatePurchaseWithItemsAndLedger,
  getAllPurchases,
  getPurchaseById,
  deletePurchaseWithItemsAndLedger,
  permanentlyDeletePurchaseWithItemsAndLedger
};