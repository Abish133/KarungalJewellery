const jwt = require("jsonwebtoken");
const { EmployeeMaster, RoleMaster } = require("../models");
const Logger = require("../utils/logger");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      Logger.warn("No token provided in request");
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required',
        statusCode: 401
      });
    }

    // Verify the token
    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        Logger.error(`Token verification failed: ${err.message}`);
        return res.status(403).json({
          status: 'error',
          message: 'Invalid or expired token',
          statusCode: 403
        });
      }

      Logger.info(`Token verified successfully for user ID: ${decoded.id || 'Unknown'}`);
      Logger.info(`Token contents: ${JSON.stringify(decoded)}`);

      req.user = decoded;

      if (!decoded.id) {
        Logger.warn('No user id found in token, proceeding with token data only');
        req.user.permissions = decoded.permissions || ['read'];
        req.user.screenAccess = decoded.screenAccess || ['dashboard'];
        req.user.role_name = decoded.role_name || 'User';
        req.user.isAdmin = decoded.role_name === 'Admin' || decoded.type === 'Admin';
        return next();
      }

      try {
        const employee = await EmployeeMaster.findOne({
          where: { employee_id: decoded.id },
          include: [
            {
              model: RoleMaster,
              as: 'role',
              attributes: ['role_id', 'role_name', 'permissions', 'screen_access', 'is_deleted', 'deleted_at']
            }
          ]
        });

        if (!employee) {
          Logger.warn(`User not found in database: ${decoded.id}, proceeding with token data only`);
          req.user.permissions = decoded.permissions || ['read'];
          req.user.screenAccess = decoded.screenAccess || ['dashboard'];
          req.user.role_name = decoded.role_name || 'User';
          req.user.isAdmin = decoded.role_name === 'Admin' || decoded.type === 'Admin';
          return next();
        }

        if ((employee.is_deleted === true || employee.deleted_at !== null) || 
            (employee.account_status && employee.account_status !== 'Active')) {
          Logger.warn(`Inactive user attempted access: ${decoded.id}`);
          return res.status(401).json({
            status: 'error',
            message: 'Your account is not active. Please contact your administrator.',
            statusCode: 401
          });
        }

        if (employee.role) {
          Logger.info(`Role details: ${JSON.stringify({
            role_id: employee.role.role_id,
            role_name: employee.role.role_name,
            is_deleted: employee.role.is_deleted,
            deleted_at: employee.role.deleted_at
          })}`);

          // Add detailed logging to identify the issue
          console.log("Checking role status:", {
            role_id: employee.role.role_id,
            role_name: employee.role.role_name,
            is_deleted: employee.role.is_deleted,
            deleted_at: employee.role.deleted_at
          });

          if (employee.role.is_deleted === true || employee.role.deleted_at !== null) {
            Logger.warn(`Inactive role detected: ${decoded.id} (${employee.role.role_id})`);
            return res.status(401).json({
              status: 'error',
              message: 'Your role is currently inactive. Please contact your administrator.',
              statusCode: 401
            });
          }
        } else {
          Logger.warn(`No role found for user: ${decoded.id}`);
        }

        req.user.id = employee.id;
        req.user.permissions = employee.role?.permissions || [];
        req.user.screenAccess = employee.role?.screen_access || [];
        req.user.role_name = employee.role?.role_name;
        req.user.isAdmin = employee.role?.role_name === 'Admin';

        if (req.user.isAdmin && (!req.user.permissions || req.user.permissions.length === 0)) {
          req.user.permissions = ['all'];
          if (!req.user.screenAccess || req.user.screenAccess.length === 0) {
            req.user.screenAccess = [
              'dashboard', 'employees', 'roles', 'settings', 
              'categories', 'subcategories', 'rates'
            ];
          }
        } else if (!req.user.permissions || req.user.permissions.length === 0) {
          req.user.permissions = ['read'];
          if (!req.user.screenAccess || req.user.screenAccess.length === 0) {
            req.user.screenAccess = ['dashboard'];
          }
        }

        Logger.info(`Authentication successful for user: ${req.user.id}`);
        next();
      } catch (error) {
        Logger.error(`Error fetching user data: ${error.message}`);
        req.user.permissions = decoded.permissions || ['read'];
        req.user.screenAccess = decoded.screenAccess || ['dashboard'];
        req.user.role_name = decoded.role_name || 'User';
        req.user.isAdmin = decoded.role_name === 'Admin' || decoded.type === 'Admin';
        next();
      }
    });
  } catch (error) {
    Logger.error(`Authentication error: ${error.message}`);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during authentication',
      statusCode: 500
    });
  }
};

// Helper function to log permission checks
const logPermissionCheck = (req, type, value) => {
  console.log("========== Access Check ==========");
  console.log(`Check Type          : ${type}`);
  console.log(`Required Value      : ${value}`);
  console.log(`User ID             : ${req.user.id || 'Unknown'}`);
  console.log(`User Role           : ${req.user.role_name || 'Unknown'}`);
  console.log(`Is Admin            : ${req.user.isAdmin === true}`);
  console.log(`User Permissions    : ${JSON.stringify(req.user.permissions || [])}`);
  console.log(`User Screen Access  : ${JSON.stringify(req.user.screenAccess || [])}`);
  console.log("=================================");
};

// Check for specific role
const hasRole = (roles) => (req, res, next) => {
  // Allow roles as string or array
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  logPermissionCheck(req, 'Role', allowedRoles.join(', '));
  
  // Admin bypass
  if (req.user.isAdmin || req.user.type === 'Admin') {
    console.log(`✅ Access granted (admin bypass) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  // Check if user has required role
  if (allowedRoles.includes(req.user.role_name)) {
    console.log(`✅ Access granted (role match) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  console.log(`❌ Role access denied for user: ${req.user.id || 'Unknown'}`);
  Logger.warn(`Role access denied for user ${req.user.id || 'Unknown'}. Required: ${allowedRoles.join(', ')}, Actual: ${req.user.role_name || 'unknown'}`);
  return res.status(403).json({
    status: 'error',
    message: 'You do not have the required role to perform this action',
    statusCode: 403
  });
};

// Check for specific permission
const hasPermission = (permission) => (req, res, next) => {
  logPermissionCheck(req, 'Permission', permission);
  
  // Admin bypass
  if (req.user.isAdmin || req.user.type === 'Admin') {
    console.log(`✅ Access granted (admin bypass) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  // Check if user has required permission
  if (req.user.permissions && (
    req.user.permissions.includes(permission) || 
    req.user.permissions.includes('all')
  )) {
    console.log(`✅ Access granted (permission match) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  console.log(`❌ Permission denied for user: ${req.user.id || 'Unknown'}`);
  Logger.warn(`Permission denied for user ${req.user.id || 'Unknown'}. Required: ${permission}, Has: ${JSON.stringify(req.user.permissions || [])}`);
  return res.status(403).json({
    status: 'error',
    message: 'You do not have permission to perform this action',
    statusCode: 403
  });
};

// Check for specific screen access
const hasScreenAccess = (screen) => (req, res, next) => {
  logPermissionCheck(req, 'Screen Access', screen);
  
  // Admin bypass
  if (req.user.isAdmin || req.user.type === 'Admin') {
    console.log(`✅ Access granted (admin bypass) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  // Check if user has access to this screen
  if (req.user.screenAccess && (
    req.user.screenAccess.includes(screen) || 
    req.user.permissions.includes('all')
  )) {
    console.log(`✅ Access granted (screen access match) for user: ${req.user.id || 'Unknown'}`);
    return next();
  }
  
  console.log(`❌ Screen access denied for user: ${req.user.id || 'Unknown'}`);
  Logger.warn(`Screen access denied for user ${req.user.id || 'Unknown'}. Required: ${screen}, Has: ${JSON.stringify(req.user.screenAccess || [])}`);
  return res.status(403).json({
    status: 'error', 
    message: 'You do not have access to this resource',
    statusCode: 403
  });
};

module.exports = { 
  authenticate, 
  hasRole, 
  hasPermission,
  hasScreenAccess
};