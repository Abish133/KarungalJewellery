'use strict';

const { ExchangeProduct } = require('../models');

class ExchangeProductController {
  // Create a new ExchangeProduct
  static async create(req, res) {
    try {
      const exchangeProductData = req.body;
      const exchangeProduct = await ExchangeProduct.create({
        ...exchangeProductData,
        created_by: req.user?.id, // Assuming user ID is available in req.user
        updated_by: req.user?.id
      });
      return res.status(201).json({
        message: 'Exchange Product created successfully',
        data: exchangeProduct
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Error creating Exchange Product',
        error: error.message
      });
    }
  }

  // Update an ExchangeProduct by ID
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const exchangeProduct = await ExchangeProduct.findByPk(id);
      if (!exchangeProduct) {
        return res.status(404).json({
          message: 'Exchange Product not found'
        });
      }

      await exchangeProduct.update({
        ...updateData,
        updated_by: req.user?.id,
        updated_at: new Date()
      });

      return res.status(200).json({
        message: 'Exchange Product updated successfully',
        data: exchangeProduct
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Error updating Exchange Product',
        error: error.message
      });
    }
  }

  // Delete an ExchangeProduct by ID (soft delete)
  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const exchangeProduct = await ExchangeProduct.findByPk(id);
      if (!exchangeProduct) {
        return res.status(404).json({
          message: 'Exchange Product not found'
        });
      }

      await exchangeProduct.update({
        is_deleted: true,
        updated_by: req.user?.id,
        updated_at: new Date()
      });

      return res.status(200).json({
        message: 'Exchange Product deleted successfully'
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Error deleting Exchange Product',
        error: error.message
      });
    }
  }

  // Get an ExchangeProduct by ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      
      const exchangeProduct = await ExchangeProduct.findByPk(id, {
        include: [
          { model: sequelize.models.Sale, as: 'Sale' },
          { model: sequelize.models.Store, as: 'Store' },
          { model: sequelize.models.Customer, as: 'Customer' },
          { model: sequelize.models.Category, as: 'Category' },
          { model: sequelize.models.Subcategory, as: 'Subcategory' },
          { model: sequelize.models.EmployeeMaster, as: 'creator' },
          { model: sequelize.models.EmployeeMaster, as: 'updater' }
        ],
        where: { is_deleted: false }
      });

      if (!exchangeProduct) {
        return res.status(404).json({
          message: 'Exchange Product not found'
        });
      }

      return res.status(200).json({
        message: 'Exchange Product retrieved successfully',
        data: exchangeProduct
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Error retrieving Exchange Product',
        error: error.message
      });
    }
  }
}

module.exports = ExchangeProductController;