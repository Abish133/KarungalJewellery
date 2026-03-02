'use strict';

const { responseHandler, Logger } = require('../utils');
const models = require('../models');
const { Op, Sequelize } = require('sequelize'); 
const { Customer } = require('../models'); // Ensure this is correct


const searchCustomersByPhone = async (req, res) => {
    try {
      const { phone } = req.query;
  
      // Validate the phone number (at least 2 digits)
      if (!phone || phone.length < 2) {
        return responseHandler(res, {
          data: [],
          status: 'success',
          message: 'Please enter at least 2 digits to search',
          statusCode: 200,
          error: null,
        });
      }
  
      // Search for customers in the database
      const customers = await Customer.findAll({
        where: {
          phone: {
            [Op.like]: `%${phone}%`  // Use LIKE to find similar phone numbers
          },
          is_deleted: false  // Ensure the customer is not deleted
        },
        attributes: ['customer_id', 'name', 'phone', 'email', 'address'],  // Select relevant fields
        limit: 10,  // Limit the number of results
        order: [['name', 'ASC']]  // Order results by name in ascending order
      });
  
      // Return the search results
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
    searchCustomersByPhone
  };