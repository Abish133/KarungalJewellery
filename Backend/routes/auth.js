// const express = require("express");
// const router = express.Router();
// const { login, refreshToken, forgotPassword, resetPassword } = require("../controllers/authController");
// const { authenticate } = require("../middleware/authMiddleware");
// const { EmployeeMaster, RoleMaster } = require("../models");
// const Logger = require("../utils/logger");

// // Login route
// router.post("/login", login);

// // Refresh token route
// router.post("/refresh-token", refreshToken);

// // Forgot password route
// router.post("/forgot-password", forgotPassword);

// // Reset password route
// router.post("/reset-password", resetPassword);

// // Verify token and get user data
// router.get("/verify", authenticate, async (req, res) => {
//   try {
//     // User is already authenticated at this point
//     const { id } = req.user;

//     // Fetch fresh user data with role and permissions
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_id: id, is_deleted: false },
//       include: [
//         {
//           model: RoleMaster,
//           as: 'role',
//           attributes: ['role_id', 'role_name', 'permissions', 'screen_access']
//         }
//       ],
//       attributes: { 
//         exclude: ['password_hash', 'password_reset_token', 'password_reset_expires']
//       }
//     });

//     if (!employee) {
//       return res.status(404).json({
//         status: 'error',
//         message: 'User not found',
//         statusCode: 404
//       });
//     }

//     // Get role data with permissions
//     const roleData = employee.role ? {
//       role_id: employee.role.role_id,
//       role_name: employee.role.role_name,
//       permissions: employee.role.permissions || [],
//       screen_access: employee.role.screen_access || []
//     } : {
//       role_name: 'User',
//       permissions: ['read'],
//       screen_access: ['dashboard']
//     };

//     // Prepare user data
//     const userData = {
//       id: employee.employee_id,
//       username: employee.username,
//       full_name: employee.full_name,
//       email: employee.email,
//       role_id: employee.role_id,
//       type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User',
//       phone: employee.phone,
//       account_status: employee.account_status
//     };

//     // Return in both formats for compatibility
//     return res.status(200).json({
//       status: 'success',
//       message: 'Token verification successful',
//       data: {
//         userData,
//         roleData,
//         user: {
//           ...employee.toJSON(),
//           isAdmin: employee.role?.role_name === 'Admin',
//           permissions: roleData.permissions,
//           screen_access: roleData.screen_access
//         }
//       }
//     });
//   } catch (error) {
//     Logger.error(`Error in verify endpoint: ${error.message}`);
//     return res.status(500).json({
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500
//     });
//   }
// });

// // Current user data
// router.get("/me", authenticate, async (req, res) => {
//   try {
//     const { id } = req.user;
    
//     // Fetch fresh user data
//     const employee = await EmployeeMaster.findOne({
//       where: { employee_id: id, is_deleted: false },
//       include: [
//         {
//           model: RoleMaster,
//           as: 'role',
//           attributes: ['role_id', 'role_name', 'permissions', 'screen_access']
//         }
//       ],
//       attributes: { 
//         exclude: ['password_hash', 'password_reset_token', 'password_reset_expires']
//       }
//     });

//     if (!employee) {
//       return res.status(404).json({
//         status: 'error',
//         message: 'User not found',
//         statusCode: 404
//       });
//     }

//     return res.status(200).json({
//       status: 'success',
//       data: employee
//     });
//   } catch (error) {
//     Logger.error(`Error in /me endpoint: ${error.message}`);
//     return res.status(500).json({
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500
//     });
//   }
// });

// // Debug route to check user permissions
// router.get("/check-permissions", authenticate, async (req, res) => {
//   try {
//     // Return the current user's permissions from the token
//     return res.status(200).json({
//       status: 'success',
//       data: {
//         id: req.user.id,
//         username: req.user.username,
//         email: req.user.email,
//         role_id: req.user.role_id,
//         type: req.user.type,
//         role_name: req.user.role_name,
//         isAdmin: req.user.isAdmin,
//         permissions: req.user.permissions || [],
//         screenAccess: req.user.screenAccess || []
//       }
//     });
//   } catch (error) {
//     Logger.error(`Error in check-permissions endpoint: ${error.message}`);
//     return res.status(500).json({
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500
//     });
//   }
// });

// // Debug route to list all registered routes
// router.get("/list-routes", authenticate, (req, res) => {
//   try {
//     // Get all registered routes in Express
//     const routes = [];
//     const expressApp = req.app;
    
//     expressApp._router.stack.forEach((middleware) => {
//       if (middleware.route) {
//         // Routes registered directly on the app
//         routes.push({
//           path: middleware.route.path,
//           methods: Object.keys(middleware.route.methods).join(', ')
//         });
//       } else if (middleware.name === 'router') {
//         // Router middleware
//         middleware.handle.stack.forEach((handler) => {
//           if (handler.route) {
//             const path = handler.route.path;
//             routes.push({
//               path: middleware.regexp.toString().includes('/api') 
//                 ? `/api${path}` 
//                 : path,
//               methods: Object.keys(handler.route.methods).join(', ')
//             });
//           }
//         });
//       }
//     });
    
//     // Return sorted routes
//     return res.status(200).json({
//       status: 'success',
//       data: routes.sort((a, b) => a.path.localeCompare(b.path))
//     });
//   } catch (error) {
//     Logger.error(`Error in list-routes endpoint: ${error.message}`);
//     return res.status(500).json({
//       status: 'error',
//       message: 'Internal server error',
//       statusCode: 500
//     });
//   }
// });

// module.exports = router;



const express = require("express");
const router = express.Router();
const { login, refreshToken, forgotPassword, resetPassword } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");
const { EmployeeMaster, RoleMaster,LoginStatus  } = require("../models");
const Logger = require("../utils/logger");

// Login route
router.post("/login", login);

// Refresh token route
router.post("/refresh-token", refreshToken);

// Forgot password route
router.post("/forgot-password", forgotPassword);

// Reset password route
router.post("/reset-password", resetPassword);

// Get login status

router.get("/login-status", authenticate, async (req, res) => {

  try {

    const loginStatus = await LoginStatus.findAll({

      include: [{

        model: EmployeeMaster,

        as: 'employee',

        attributes: ['employee_id', 'full_name', 'username', 'email', 'role_id']

      }],

      order: [

        ['login_date', 'DESC'],

        ['login_time', 'DESC']

      ],

      limit: 1000 // Get last 100 login records

    });



    return res.status(200).json({

      status: 'success',

      message: 'Login status retrieved successfully',

      data: loginStatus

    });

  } catch (error) {

    Logger.error(`Error fetching login status: ${error.message}`);

    return res.status(500).json({

      status: 'error',

      message: 'Failed to fetch login status',

      error: error.message

    });

  }

});



// Verify token and get user data
router.get("/verify", authenticate, async (req, res) => {
  try {
    // User is already authenticated at this point
    const { id } = req.user;

    // Fetch fresh user data with role and permissions
    const employee = await EmployeeMaster.findOne({
      where: { employee_id: id, is_deleted: false },
      include: [
        {
          model: RoleMaster,
          as: 'role',
          attributes: ['role_id', 'role_name', 'permissions', 'screen_access']
        }
      ],
      attributes: { 
        exclude: ['password_hash', 'password_reset_token', 'password_reset_expires']
      }
    });

    if (!employee) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
        statusCode: 404
      });
    }

    // Get role data with permissions
    const roleData = employee.role ? {
      role_id: employee.role.role_id,
      role_name: employee.role.role_name,
      permissions: employee.role.permissions || [],
      screen_access: employee.role.screen_access || []
    } : {
      role_name: 'User',
      permissions: ['read'],
      screen_access: ['dashboard']
    };

    // Prepare user data
    const userData = {
      id: employee.employee_id,
      username: employee.username,
      full_name: employee.full_name,
      email: employee.email,
      role_id: employee.role_id,
      type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User',
      phone: employee.phone,
      account_status: employee.account_status
    };

    // Return in both formats for compatibility
    return res.status(200).json({
      status: 'success',
      message: 'Token verification successful',
      data: {
        userData,
        roleData,
        user: {
          ...employee.toJSON(),
          isAdmin: employee.role?.role_name === 'Admin',
          permissions: roleData.permissions,
          screen_access: roleData.screen_access
        }
      }
    });
  } catch (error) {
    Logger.error(`Error in verify endpoint: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      statusCode: 500
    });
  }
});

// Current user data
router.get("/me", authenticate, async (req, res) => {
  try {
    const { id } = req.user;
    
    // Fetch fresh user data
    const employee = await EmployeeMaster.findOne({
      where: { employee_id: id, is_deleted: false },
      include: [
        {
          model: RoleMaster,
          as: 'role',
          attributes: ['role_id', 'role_name', 'permissions', 'screen_access']
        }
      ],
      attributes: { 
        exclude: ['password_hash', 'password_reset_token', 'password_reset_expires']
      }
    });

    if (!employee) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
        statusCode: 404
      });
    }

    return res.status(200).json({
      status: 'success',
      data: employee
    });
  } catch (error) {
    Logger.error(`Error in /me endpoint: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      statusCode: 500
    });
  }
});

// Debug route to check user permissions
router.get("/check-permissions", authenticate, async (req, res) => {
  try {
    // Return the current user's permissions from the token
    return res.status(200).json({
      status: 'success',
      data: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        role_id: req.user.role_id,
        type: req.user.type,
        role_name: req.user.role_name,
        isAdmin: req.user.isAdmin,
        permissions: req.user.permissions || [],
        screenAccess: req.user.screenAccess || []
      }
    });
  } catch (error) {
    Logger.error(`Error in check-permissions endpoint: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      statusCode: 500
    });
  }
});

// Debug route to list all registered routes
router.get("/list-routes", authenticate, (req, res) => {
  try {
    // Get all registered routes in Express
    const routes = [];
    const expressApp = req.app;
    
    expressApp._router.stack.forEach((middleware) => {
      if (middleware.route) {
        // Routes registered directly on the app
        routes.push({
          path: middleware.route.path,
          methods: Object.keys(middleware.route.methods).join(', ')
        });
      } else if (middleware.name === 'router') {
        // Router middleware
        middleware.handle.stack.forEach((handler) => {
          if (handler.route) {
            const path = handler.route.path;
            routes.push({
              path: middleware.regexp.toString().includes('/api') 
                ? `/api${path}` 
                : path,
              methods: Object.keys(handler.route.methods).join(', ')
            });
          }
        });
      }
    });
    
    // Return sorted routes
    return res.status(200).json({
      status: 'success',
      data: routes.sort((a, b) => a.path.localeCompare(b.path))
    });
  } catch (error) {
    Logger.error(`Error in list-routes endpoint: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      statusCode: 500
    });
  }
});

module.exports = router;