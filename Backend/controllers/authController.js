// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const { EmployeeMaster, RoleMaster } = require("../models");
// const Joi = require('joi');
// const { generateAccessToken, generateRefreshToken, responseHandler } = require("../utils");
// const Logger = require("../utils/logger");
// const crypto = require('crypto');
// const { sendEmail } = require('./emailController');
// const emailTemplates = require('../utils/emailTemplates');

// const login = async (req, res) => {
//   const { email, password } = req.body;

//   const loginSchema = Joi.object({
//     email: Joi.string().required(),
//     password: Joi.string().min(6).required(),
//   });

//   const { error } = loginSchema.validate(req.body);
//   if (error) {
//     Logger.warn(`Login validation failed for email: ${email} - ${error.details[0].message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: error.details[0].message,
//       statusCode: 400,
//       error: 'Validation error',
//     });
//   }

//   try {
//     // Find the employee with their role information
//     const employee = await EmployeeMaster.findOne({
//       where: { email, is_deleted: false },
//       include: [
//         {
//           model: RoleMaster,
//           as: 'role',
//           attributes: ['role_id', 'role_name', 'permissions', 'screen_access', 'is_deleted'],
//         },
//       ],
//     });

//     if (!employee) {
//       Logger.error(`Login failed for email: ${email} - Employee not found`);
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Invalid email or password',
//         statusCode: 401,
//         error: 'Authentication failed',
//       });
//     }

//     // Verify password
//     const isPasswordValid = await employee.checkPassword(password);
//     if (!isPasswordValid) {
//       Logger.error(`Login failed for email: ${email} - Invalid password`);
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Invalid email or password',
//         statusCode: 401,
//         error: 'Authentication failed',
//       });
//     }
    
//     // Check if the role is active - get role details
//     if (employee.role_id) {
//       const roleData = await RoleMaster.findOne({
//         where: { role_id: employee.role_id },
//         paranoid: false, // Include soft-deleted records
//         attributes: ['role_id', 'role_name', 'is_deleted', 'deleted_at']
//       });

//       // Log the exact role values for debugging
//       console.log('Role check during login:', {
//         role_id: roleData?.get('role_id'),
//         role_name: roleData?.get('role_name'),
//         is_deleted_raw: roleData?.get('is_deleted'),
//         deleted_at_raw: roleData?.get('deleted_at'),
//         // Also log the native properties
//         is_deleted: roleData?.is_deleted,
//         is_deleted_type: typeof roleData?.is_deleted,
//         deleted_at: roleData?.deleted_at
//       });

//       // Be extremely specific about inactive role conditions
//       const isRoleInactive = roleData && (
//         Boolean(roleData.get('is_deleted')) === true || 
//         roleData.deleted_at !== null
//       );

//       if (isRoleInactive) {
//         Logger.error(`Login blocked - Role inactive: ${employee.employee_id} (${employee.role_id})`);
//         return responseHandler(res, {
//           data: null,
//           status: 'error',
//           message: 'Your role is currently inactive. Please contact your administrator.',
//           statusCode: 401,
//           error: 'Unauthorized - Inactive role'
//         });
//       }
//     }

//     // Check if account is active
//     if (employee.account_status !== 'Active') {
//       Logger.error(`Login failed for email: ${email} - Account not active (Status: ${employee.account_status})`);
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: `Your account is ${employee.account_status.toLowerCase()}. Please contact an administrator.`,
//         statusCode: 403,
//         error: 'Account not active',
//       });
//     }

//     // Generate tokens
//     const userData = {
//       employee_id: employee.employee_id,
//       email: employee.email,
//       username: employee.username,
//       full_name: employee.full_name,
//       role_id: employee.role_id,
//       // Determine if the user is an admin based on role
//       type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User'
//     };
    
//     const accessToken = generateAccessToken(userData);
//     const refreshToken = generateRefreshToken(userData);

//     // Get role data with permissions and screen access
//     console.log('Role data from database:', {
//       role_id: employee.role?.role_id,
//       role_name: employee.role?.role_name,
//       is_deleted: employee.role?.is_deleted,
//       is_deleted_type: typeof employee.role?.is_deleted,
//       raw_value: employee.role?.dataValues?.is_deleted
//     });
    
//     // Helper function to get complete and accurate role data
//     const getCompleteRoleData = async (roleId) => {
//       if (!roleId) return null;
      
//       try {
//         // Get role with explicit paranoid: false to include soft-deleted roles
//         const completeRole = await RoleMaster.findByPk(roleId, {
//           paranoid: false, // Important: include soft-deleted records
//           attributes: ['role_id', 'role_name', 'permissions', 'screen_access', 'is_deleted', 'deleted_at']
//         });
        
//         if (!completeRole) return null;
        
//         // Log the exact values to debug role status
//         console.log('Complete role data from database:', {
//           role_id: completeRole.role_id,
//           role_name: completeRole.role_name,
//           is_deleted: completeRole.is_deleted,
//           is_deleted_type: typeof completeRole.is_deleted,
//           deleted_at: completeRole.deleted_at
//         });
        
//         // More careful determination of is_deleted status
//         // Convert to boolean properly based on actual value
//         const isDeleted = completeRole.is_deleted === true || 
//                          completeRole.is_deleted === 1 ||
//                          completeRole.is_deleted === '1' ||
//                          completeRole.deleted_at !== null;
        
//         return {
//           role_id: completeRole.role_id,
//           role_name: completeRole.role_name,
//           permissions: completeRole.permissions || [],
//           screen_access: completeRole.screen_access || [],
//           is_deleted: isDeleted
//         };
//       } catch (error) {
//         console.error('Error getting complete role data:', error);
//         return null;
//       }
//     };
    
//     // Get complete role data using helper function
//     const completeRoleData = await getCompleteRoleData(employee.role_id);
    
//     // Use the complete role data or fallback
//     const roleData = completeRoleData || {
//       role_name: 'User',
//       permissions: ['read'],
//       screen_access: ['dashboard'],
//       is_deleted: false
//     };
    
//     // Update last login timestamp
//     await employee.update({ 
//       last_login: new Date() 
//     });

//     // Create a complete user object with permissions
//     const userWithPermissions = {
//       ...employee.get(),
//       isAdmin: employee.role?.role_name === 'Admin',
//       permissions: roleData.permissions,
//       screen_access: roleData.screen_access
//     };

//     Logger.info(`Login successful for email: ${email}`);

//     return responseHandler(res, {
//       data: {
//         accessToken,
//         refreshToken,
//         userData,
//         roleData,
//         user: userWithPermissions
//       },
//       status: 'success',
//       message: 'Login successful',
//       statusCode: 200,
//       error: null,
//     });

//   } catch (error) {
//     Logger.error(`Error during login for email: ${email} - ${error.message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// const refreshToken = (req, res) => {
//   const { token } = req.body;

//   if (!token) {
//     Logger.warn('Refresh token not provided');
//     return res.sendStatus(403);
//   }

//   jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, user) => {
//     if (err) {
//       Logger.error('Invalid refresh token');
//       return res.sendStatus(403);
//     }

//     const accessToken = generateAccessToken(user);
//     Logger.info(`Refresh token used successfully for user: ${user.email}`);

//     res.json({ accessToken });
//   });
// };

// // Forgot Password Controller
// const forgotPassword = async (req, res) => {
//   // Log the raw body for debugging
//   console.log('Forgot password request body:', req.body);
//   const email = req.body.email;
//   console.log('Parsed email:', email);
//   if (!email) {
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Email is required',
//       statusCode: 400,
//     });
//   }
//   try {
//     const user = await EmployeeMaster.findOne({ where: { email, is_deleted: false } });
//     if (!user) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'No account found with that email address.',
//         statusCode: 404,
//       });
//     }
//     // Generate token and expiry
//     const token = crypto.randomBytes(32).toString('hex');
//     const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
//     user.password_reset_token = token;
//     user.password_reset_expires = expires;
//     await user.save();
//     // Send email
//     const resetLink = `http://localhost:5173/reset-password/${token}`;
//     await sendEmail({
//       to: user.email,
//       subject: 'Password Reset Request',
//       html: emailTemplates.resetPasswordTemplate(resetLink),
//     });
//     return responseHandler(res, {
//       data: null,
//       status: 'success',
//       message: 'Password reset instructions sent to your email.',
//       statusCode: 200,
//     });
//   } catch (error) {
//     Logger.error('Forgot password error (full object):', error);
//     return res.status(500).json({
//       message: 'Failed to send reset link. Please try again later.',
//       error: error,
//     });
//   }
// };

// // Reset Password Controller
// const resetPassword = async (req, res) => {
//   const { token, password } = req.body;
//   if (!token || !password) {
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Token and new password are required',
//       statusCode: 400,
//     });
//   }
//   try {
//     const user = await EmployeeMaster.findOne({
//       where: {
//         password_reset_token: token,
//         password_reset_expires: { [require('sequelize').Op.gt]: new Date() },
//         is_deleted: false,
//       },
//     });
//     if (!user) {
//       return responseHandler(res, {
//         data: null,
//         status: 'error',
//         message: 'Invalid or expired password reset token.',
//         statusCode: 400,
//       });
//     }
//     // Update password and clear token
//     const salt = await bcrypt.genSalt(10);
//     user.password_hash = await bcrypt.hash(password, salt);
//     user.password_reset_token = null;
//     user.password_reset_expires = null;
//     await user.save();
//     return responseHandler(res, {
//       data: null,
//       status: 'success',
//       message: 'Password reset successful',
//       statusCode: 200,
//     });
//   } catch (error) {
//     Logger.error(`Reset password error: ${error.message}`);
//     return responseHandler(res, {
//       data: null,
//       status: 'error',
//       message: 'Failed to reset password. Please try again.',
//       statusCode: 500,
//       error: error.message,
//     });
//   }
// };

// module.exports = { login, refreshToken, forgotPassword, resetPassword };



const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { EmployeeMaster, RoleMaster,LoginStatus  } = require("../models");
const Joi = require('joi');
const { generateAccessToken, generateRefreshToken, responseHandler } = require("../utils");
const Logger = require("../utils/logger");
const crypto = require('crypto');
const { sendEmail } = require('./emailController');
const emailTemplates = require('../utils/emailTemplates');
const { Op } = require('sequelize');

const login = async (req, res) => {
  const { email, password } = req.body;

  const loginSchema = Joi.object({
    email: Joi.string().required(),
    password: Joi.string().min(6).required(),
  });

  const { error } = loginSchema.validate(req.body);
  if (error) {
    Logger.warn(`Login validation failed for email: ${email} - ${error.details[0].message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: error.details[0].message,
      statusCode: 400,
      error: 'Validation error',
    });
  }

  try {
    // Find the employee with their role information
    const employee = await EmployeeMaster.findOne({
      where: { email, is_deleted: false },
      include: [
        {
          model: RoleMaster,
          as: 'role',
          attributes: ['role_id', 'role_name', 'permissions', 'screen_access', 'is_deleted'],
        },
      ],
    });

    if (!employee) {
      Logger.error(`Login failed for email: ${email} - Employee not found`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Invalid email or password',
        statusCode: 401,
        error: 'Authentication failed',
      });
    }

    // Verify password
    const isPasswordValid = await employee.checkPassword(password);
    if (!isPasswordValid) {
      Logger.error(`Login failed for email: ${email} - Invalid password`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Invalid email or password',
        statusCode: 401,
        error: 'Authentication failed',
      });
    }
    
    // Check if the role is active - get role details
    if (employee.role_id) {
      const roleData = await RoleMaster.findOne({
        where: { role_id: employee.role_id },
        paranoid: false, // Include soft-deleted records
        attributes: ['role_id', 'role_name', 'is_deleted', 'deleted_at']
      });

      // Log the exact role values for debugging
      console.log('Role check during login:', {
        role_id: roleData?.get('role_id'),
        role_name: roleData?.get('role_name'),
        is_deleted_raw: roleData?.get('is_deleted'),
        deleted_at_raw: roleData?.get('deleted_at'),
        // Also log the native properties
        is_deleted: roleData?.is_deleted,
        is_deleted_type: typeof roleData?.is_deleted,
        deleted_at: roleData?.deleted_at
      });

      // Be extremely specific about inactive role conditions
      const isRoleInactive = roleData && (
        Boolean(roleData.get('is_deleted')) === true || 
        roleData.deleted_at !== null
      );

      if (isRoleInactive) {
        Logger.error(`Login blocked - Role inactive: ${employee.employee_id} (${employee.role_id})`);
        return responseHandler(res, {
          data: null,
          status: 'error',
          message: 'Your role is currently inactive. Please contact your administrator.',
          statusCode: 401,
          error: 'Unauthorized - Inactive role'
        });
      }
    }

    // Check if account is active
    if (employee.account_status !== 'Active') {
      Logger.error(`Login failed for email: ${email} - Account not active (Status: ${employee.account_status})`);
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: `Your account is ${employee.account_status.toLowerCase()}. Please contact an administrator.`,
        statusCode: 403,
        error: 'Account not active',
      });
    }

    // Generate tokens
    const userData = {
      employee_id: employee.employee_id,
      email: employee.email,
      username: employee.username,
      full_name: employee.full_name,
      role_id: employee.role_id,
      // Determine if the user is an admin based on role
      type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User',
       store_id: employee.store_id,
    };
    
    const accessToken = generateAccessToken(userData);
    const refreshToken = generateRefreshToken(userData);



    
    // Get role data with permissions and screen access
    console.log('Role data from database:', {
      role_id: employee.role?.role_id,
      role_name: employee.role?.role_name,
      is_deleted: employee.role?.is_deleted,
      is_deleted_type: typeof employee.role?.is_deleted,
      raw_value: employee.role?.dataValues?.is_deleted
    });
    
    // Helper function to get complete and accurate role data
    const getCompleteRoleData = async (roleId) => {
      if (!roleId) return null;
      
      try {
        // Get role with explicit paranoid: false to include soft-deleted roles
        const completeRole = await RoleMaster.findByPk(roleId, {
          paranoid: false, // Important: include soft-deleted records
          attributes: ['role_id', 'role_name', 'permissions', 'screen_access', 'is_deleted', 'deleted_at']
        });
        
        if (!completeRole) return null;
        
        // Log the exact values to debug role status
        console.log('Complete role data from database:', {
          role_id: completeRole.role_id,
          role_name: completeRole.role_name,
          is_deleted: completeRole.is_deleted,
          is_deleted_type: typeof completeRole.is_deleted,
          deleted_at: completeRole.deleted_at
        });
        
        // More careful determination of is_deleted status
        // Convert to boolean properly based on actual value
        const isDeleted = completeRole.is_deleted === true || 
                         completeRole.is_deleted === 1 ||
                         completeRole.is_deleted === '1' ||
                         completeRole.deleted_at !== null;
        
        return {
          role_id: completeRole.role_id,
          role_name: completeRole.role_name,
          permissions: completeRole.permissions || [],
          screen_access: completeRole.screen_access || [],
          is_deleted: isDeleted
        };
      } catch (error) {
        console.error('Error getting complete role data:', error);
        return null;
      }
    };
    
    // Get complete role data using helper function
    const completeRoleData = await getCompleteRoleData(employee.role_id);
    
    // Use the complete role data or fallback
    const roleData = completeRoleData || {
      role_name: 'User',
      permissions: ['read'],
      screen_access: ['dashboard'],
      is_deleted: false
    };
    


    // Record login event

    try {

      const now = new Date();

      // Adjust to IST (UTC+5:30)

      const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds

      const istTime = new Date(now.getTime() + istOffset);

      const loginTime = istTime.toTimeString().split(' ')[0]; // HH:mm:ss

      const loginDate = istTime.toISOString().split('T')[0]; // YYYY-MM-DD



      await LoginStatus.create({

        employee_id: employee.employee_id,

        login_time: loginTime,

        login_date: loginDate,

      });



      Logger.info(`Login status recorded for employee_id: ${employee.employee_id}, date: ${loginDate}, time: ${loginTime}`);

    } catch (loginStatusError) {

      Logger.error(`Failed to record login status for employee_id: ${employee.employee_id} - ${loginStatusError.message}`);

      // Continue login even if login status recording fails

    }

    // Update last login timestamp
    await employee.update({ 
      last_login: new Date() 
    });

    // Create a complete user object with permissions
    const userWithPermissions = {
      ...employee.get(),
      isAdmin: employee.role?.role_name === 'Admin',
      permissions: roleData.permissions,
      screen_access: roleData.screen_access
    };

    Logger.info(`Login successful for email: ${email}`);

    return responseHandler(res, {
      data: {
        accessToken,
        refreshToken,
        userData,
        roleData,
        user: userWithPermissions
      },
      status: 'success',
      message: 'Login successful',
      statusCode: 200,
      error: null,
    });

  } catch (error) {
    Logger.error(`Error during login for email: ${email} - ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Internal server error',
      statusCode: 500,
      error: error.message,
    });
  }
};


const getLoginStatus = async (req, res) => {

  try {

    const {

      search = '',

      fromDate = '',

      toDate = '',

      nameFilter = ''

    } = req.query;



    // Build where clause for filtering

    const whereClause = {};

    if (fromDate && toDate) {

      whereClause.login_date = {

        [Op.between]: [fromDate, toDate]

      };

    } else if (fromDate) {

      whereClause.login_date = {

        [Op.gte]: fromDate

      };

    } else if (toDate) {

      whereClause.login_date = {

        [Op.lte]: toDate

      };

    }



    // Build employee where clause for name filtering

    const employeeWhereClause = {

      is_deleted: false

    };



    if (search || nameFilter) {

      employeeWhereClause[Op.or] = [

        { full_name: { [Op.iLike]: `%${search || nameFilter}%` } },

        { username: { [Op.iLike]: `%${search || nameFilter}%` } }

      ];

    }



    // Get all login statuses with filters

    const loginStatuses = await LoginStatus.findAll({

      include: [{

        model: EmployeeMaster,

        as: 'employee',

        attributes: ['employee_id', 'full_name', 'username'],

        where: employeeWhereClause

      }],

      where: whereClause,

      order: [['login_date', 'DESC'], ['login_time', 'DESC']]

    });



    const formattedData = loginStatuses.map(status => ({

      login_id: status.login_id,

      employee_id: status.employee_id,

      login_date: status.login_date,

      login_time: status.login_time,

      employee: status.employee ? {

        employee_id: status.employee.employee_id,

        full_name: status.employee.full_name,

        username: status.employee.username,

      } : null,

    }));



    Logger.info('Login status fetched successfully');



    return responseHandler(res, {

      data: formattedData,

      count: formattedData.length,

      totalPages: 1,

      currentPage: 1,

      status: 'success',

      message: 'Login status retrieved',

      statusCode: 200,

      error: null,

    });

  } catch (error) {

    Logger.error(`Error fetching login status: ${error.message}`);

    return responseHandler(res, {

      data: null,

      status: 'error',

      message: 'Failed to fetch login status',

      statusCode: 500,

      error: error.message,

    });

  }

};

const refreshToken = (req, res) => {
  const { token } = req.body;

  if (!token) {
    Logger.warn('Refresh token not provided');
    return res.sendStatus(403);
  }

  jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, user) => {
    if (err) {
      Logger.error('Invalid refresh token');
      return res.sendStatus(403);
    }

    const accessToken = generateAccessToken(user);
    Logger.info(`Refresh token used successfully for user: ${user.email}`);

    res.json({ accessToken });
  });
};

// Forgot Password Controller
const forgotPassword = async (req, res) => {
  // Log the raw body for debugging
  console.log('Forgot password request body:', req.body);
  const email = req.body.email;
  console.log('Parsed email:', email);
  if (!email) {
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Email is required',
      statusCode: 400,
    });
  }
  try {
    const user = await EmployeeMaster.findOne({ where: { email, is_deleted: false } });
    if (!user) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'No account found with that email address.',
        statusCode: 404,
      });
    }
    // Generate token and expiry
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    user.password_reset_token = token;
    user.password_reset_expires = expires;
    await user.save();
    // Send email
    const resetLink = `http://localhost:5173/reset-password/${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: emailTemplates.resetPasswordTemplate(resetLink),
    });
    return responseHandler(res, {
      data: null,
      status: 'success',
      message: 'Password reset instructions sent to your email.',
      statusCode: 200,
    });
  } catch (error) {
    Logger.error('Forgot password error (full object):', error);
    return res.status(500).json({
      message: 'Failed to send reset link. Please try again later.',
      error: error,
    });
  }
};

// Reset Password Controller
const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Token and new password are required',
      statusCode: 400,
    });
  }
  try {
    const user = await EmployeeMaster.findOne({
      where: {
        password_reset_token: token,
        password_reset_expires: { [require('sequelize').Op.gt]: new Date() },
        is_deleted: false,
      },
    });
    if (!user) {
      return responseHandler(res, {
        data: null,
        status: 'error',
        message: 'Invalid or expired password reset token.',
        statusCode: 400,
      });
    }
    // Update password and clear token
    const salt = await bcrypt.genSalt(10);
    user.password_hash = await bcrypt.hash(password, salt);
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await user.save();
    return responseHandler(res, {
      data: null,
      status: 'success',
      message: 'Password reset successful',
      statusCode: 200,
    });
  } catch (error) {
    Logger.error(`Reset password error: ${error.message}`);
    return responseHandler(res, {
      data: null,
      status: 'error',
      message: 'Failed to reset password. Please try again.',
      statusCode: 500,
      error: error.message,
    });
  }
};

module.exports = { login, refreshToken, forgotPassword, resetPassword,getLoginStatus, refreshToken };
