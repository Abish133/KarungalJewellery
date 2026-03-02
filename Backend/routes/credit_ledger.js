const express = require('express');
const router = express.Router();
const { authenticate, hasPermission } = require('../middleware/authMiddleware');
const { CreditLedger, Vendor, Purchase, sequelize, Customer, Sale, Estimate } = require('../models');
const { responseHandler } = require('../utils');
const { Op } = require('sequelize');

// Get credit ledger entries by vendor ID
router.get('/vendor/:id', 
  authenticate,
  hasPermission('read'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const vendor_id = parseInt(id, 10);

      if (isNaN(vendor_id)) {
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid vendor ID',
          statusCode: 400,
          error: 'Vendor ID must be a number',
        });
      }

      const creditLedgers = await CreditLedger.findAll({
        where: {
          vendor_id,
          reference_type: 'Purchase',
          is_deleted: false,
          // Only include original credit entries, not payment records
          parent_credit_id: null
        },
        include: [
          {
            model: Purchase,
            attributes: ['purchase_id', 'purchase_date', 'final_amount', 'payment_mode'],
            required: false,
          },
          {
            model: Vendor,
            attributes: ['name', 'phone', 'email'],
            required: false,
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return responseHandler(res, {
        data: creditLedgers,
        status: 'success',
        message: 'Credit ledger entries retrieved successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error retrieving credit ledger entries: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  }
);

// Get credit ledger entries by customer ID
router.get('/customer/:id', 
  authenticate,
  hasPermission('read'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const customer_id = parseInt(id, 10);

      if (isNaN(customer_id)) {
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid customer ID',
          statusCode: 400,
          error: 'Customer ID must be a number',
        });
      }

      const creditLedgers = await CreditLedger.findAll({
        where: {
          customer_id,
          reference_type: 'Sale',
          is_deleted: false,
          // Only include original credit entries, not payment records
          parent_credit_id: null
        },
        include: [
          {
            model: Sale,
            as: 'Sale',
            attributes: ['sale_id', 'sale_date', 'final_amount', 'payment_mode', 'invoice_id'],
            required: false,
          },
          {
            model: Customer,
            attributes: ['name', 'phone', 'email'],
            required: false,
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return responseHandler(res, {
        data: creditLedgers,
        status: 'success',
        message: 'Customer credit ledger entries retrieved successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error retrieving customer credit ledger entries: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  }
);

// Update a credit ledger entry (make payment)
router.put('/payment/:id', 
  authenticate,
  hasPermission('write'),
  async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
      const { id } = req.params;
      const credit_id = parseInt(id, 10);
      const { payment_amount, payment_mode, payment_date, payment_reference, notes, updated_by } = req.body;

      if (isNaN(credit_id)) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid credit ID',
          statusCode: 400,
          error: 'Credit ID must be a number',
        });
      }

      if (!payment_amount || payment_amount <= 0) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Payment amount must be greater than zero',
          statusCode: 400,
          error: 'Invalid payment amount',
        });
      }

      // Find the credit ledger entry
      const originalCredit = await CreditLedger.findOne({
        where: {
          credit_id,
          is_deleted: false
        },
        transaction
      });

      if (!originalCredit) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Credit ledger entry not found',
          statusCode: 404,
          error: 'Credit ledger not found',
        });
      }

      if (payment_amount > originalCredit.balance_amount) {
        await transaction.rollback();
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Payment amount cannot exceed balance amount',
          statusCode: 400,
          error: 'Invalid payment amount',
        });
      }

      // Calculate new balance for the original credit
      const newBalanceAmount = parseFloat(originalCredit.balance_amount) - parseFloat(payment_amount);

      // Instead of updating the original record, create a new payment record
      const paymentRecord = await CreditLedger.create({
        store_id: originalCredit.store_id,
        reference_type: originalCredit.reference_type,
        reference_id: originalCredit.reference_id,
        customer_id: originalCredit.customer_id,
        vendor_id: originalCredit.vendor_id,
        parent_credit_id: credit_id, // Link to the parent credit
        due_amount: 0, // For payment records, the due_amount is 0
        paid_amount: parseFloat(payment_amount),
        balance_amount: 0, // For payment records, the balance_amount is 0
        payment_date: payment_date || new Date(),
        payment_mode,
        payment_reference,
        notes,
        created_at: new Date(),
        updated_at: new Date(),
        created_by: updated_by,
        updated_by,
        is_deleted: false
      }, { transaction });

      // Update only the balance_amount in the original credit
      await originalCredit.update({
        balance_amount: newBalanceAmount,
        updated_at: new Date(),
        updated_by
      }, { transaction });

      await transaction.commit();

      // Get the updated original credit with associations
      const updatedOriginalCredit = await CreditLedger.findOne({
        where: { credit_id },
        include: [
          {
            model: Purchase,
            attributes: ['purchase_id', 'purchase_date', 'final_amount', 'payment_mode'],
            required: false,
          },
          {
            model: Vendor,
            attributes: ['name', 'phone', 'email'],
            required: false,
          },
          {
            model: Sale,
            as: 'Sale',
            attributes: ['sale_id', 'sale_date', 'final_amount', 'payment_mode', 'invoice_id'],
            required: false,
          },
          {
            model: Estimate,
            as: 'Estimate',
            attributes: ['estimate_id', 'estimate_date', 'final_amount', 'payment_mode', 'estimate_number'],
            required: false,
          },
          {
            model: Customer,
            attributes: ['name', 'phone', 'email'],
            required: false,
          }
        ]
      });

      return responseHandler(res, {
        data: updatedOriginalCredit,
        status: 'success',
        message: 'Payment recorded successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      if (transaction && !transaction.finished) {
        await transaction.rollback();
      }
      console.error(`Error recording payment: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  }
);

// Get payment history for a credit ledger entry
router.get('/payment-history/:id', 
  authenticate,
  hasPermission('read'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const credit_id = parseInt(id, 10);

      if (isNaN(credit_id)) {
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid credit ID',
          statusCode: 400,
          error: 'Credit ID must be a number',
        });
      }

      // First get the parent credit record to check for initial payment
      const parentCredit = await CreditLedger.findOne({
        where: {
          credit_id,
          is_deleted: false
        },
        include: [
          {
            model: Purchase,
            attributes: ['purchase_id', 'purchase_date', 'payment_mode'],
            required: false,
          },
          {
            model: Sale,
            as: 'Sale',
            attributes: ['sale_id', 'sale_date', 'payment_mode', 'invoice_id'],
            required: false,
          },
          {
            model: Estimate,
            as: 'Estimate',
            attributes: ['estimate_id', 'estimate_date', 'payment_mode', 'estimate_number'],
            required: false,
          }
        ]
      });

      if (!parentCredit) {
        return responseHandler(res, {
          data: [],
          status: 'success',
          message: 'No credit record found',
          statusCode: 200,
          error: null,
        });
      }

      // Get all payment records associated with this credit
      const paymentHistory = await CreditLedger.findAll({
        where: {
          parent_credit_id: credit_id,
          is_deleted: false
        },
        include: [
          {
            model: sequelize.models.EmployeeMaster,
            as: 'creator',
            attributes: ['employee_id', 'full_name', 'username'],
            required: false
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // Format the payment history records
      const formattedPaymentHistory = paymentHistory.map((payment, index) => ({
        payment_id: payment.credit_id, // Use the credit_id of the payment record as the payment_id
        credit_id: credit_id,
        payment_date: payment.payment_date || payment.created_at,
        amount: parseFloat(payment.paid_amount),
        payment_mode: payment.payment_mode || 'Cash',
        reference: payment.payment_reference || '',
        notes: payment.notes || '',
        created_by: payment.created_by,
        creator_name: payment.creator ? payment.creator.full_name : null,
        is_initial_payment: false
      }));

      // Add the initial payment record if there was one (paid_amount > 0)
      const initialPaidAmount = parseFloat(parentCredit.paid_amount) || 0;
      const dueAmount = parseFloat(parentCredit.due_amount) || 0;

      // Calculate total of subsequent payments
      const subsequentPaymentsTotal = formattedPaymentHistory.reduce(
        (sum, payment) => sum + parseFloat(payment.amount), 
        0
      );

      // Calculate the difference between due amount and balance amount to determine total paid
      const balanceAmount = parseFloat(parentCredit.balance_amount) || 0;
      const totalPaidAmount = dueAmount - balanceAmount;
      
      // If there's a discrepancy between the calculated paid and the actual paid, add it as initial payment
      if (totalPaidAmount > subsequentPaymentsTotal) {
        // Calculate the initial payment amount
        const initialPaymentAmount = totalPaidAmount - subsequentPaymentsTotal;
        
        // Only include if there's a meaningful amount
        if (initialPaymentAmount >= 0.01) {
          // Determine the payment source based on reference_type
          const paymentSource = parentCredit.reference_type === 'Sale' ? 
            (parentCredit.Sale ? parentCredit.Sale.payment_mode : 'Initial Payment') : 
            (parentCredit.Purchase ? parentCredit.Purchase.payment_mode : 'Initial Payment');
          
          const referenceLabel = parentCredit.reference_type === 'Sale' ? 
            'Initial payment during sale' : 'Initial payment during purchase';
          
          // Get creator details if available
          let creatorName = null;
          if (parentCredit.created_by) {
            const creator = await sequelize.models.EmployeeMaster.findByPk(parentCredit.created_by);
            if (creator) {
              creatorName = creator.full_name;
            }
          }
          
          // Create an initial payment record
          const initialPayment = {
            payment_id: `initial-${credit_id}`,
            credit_id: credit_id,
            payment_date: parentCredit.payment_date || parentCredit.created_at,
            amount: initialPaymentAmount,
            payment_mode: parentCredit.payment_mode || paymentSource,
            reference: parentCredit.payment_reference || referenceLabel,
            notes: parentCredit.notes || `Payment made at the time of ${parentCredit.reference_type.toLowerCase()}`,
            created_by: parentCredit.created_by,
            creator_name: creatorName,
            is_initial_payment: true
          };
          
          // Add to the beginning of the payment history
          formattedPaymentHistory.unshift(initialPayment);
        }
      }

      return responseHandler(res, {
        data: formattedPaymentHistory,
        status: 'success',
        message: 'Payment history retrieved successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error retrieving payment history: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  }
);

// Get estimate credit ledger entries by customer ID
router.get('/estimate/:id', 
  authenticate,
  hasPermission('read'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const customer_id = parseInt(id, 10);

      if (isNaN(customer_id)) {
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Invalid customer ID',
          statusCode: 400,
          error: 'Customer ID must be a number',
        });
      }

      const creditLedgers = await CreditLedger.findAll({
        where: {
          customer_id,
          reference_type: 'Estimate',
          is_deleted: false,
          // Only include original credit entries, not payment records
          parent_credit_id: null
        },
        include: [
          {
            model: Estimate,
            as: 'Estimate',
            attributes: ['estimate_id', 'estimate_date', 'final_amount', 'estimate_number'],
            required: false,
          },
          {
            model: Customer,
            attributes: ['name', 'phone', 'email'],
            required: false,
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return responseHandler(res, {
        data: creditLedgers,
        status: 'success',
        message: 'Estimate credit ledger entries retrieved successfully',
        statusCode: 200,
        error: null,
      });
    } catch (error) {
      console.error(`Error retrieving estimate credit ledger entries: ${error.message}`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Internal server error',
        statusCode: 500,
        error: error.message,
      });
    }
  }
);

module.exports = router; 