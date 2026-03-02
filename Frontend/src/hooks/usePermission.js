import { useSelector } from 'react-redux';
import { 
  selectUserPermissions, 
  selectUserScreenAccess, 
  selectIsAdmin,
  selectUserRole
} from '../store/slices/authSlice';

/**
 * Custom hook to check user permissions
 * 
 * @returns {Object} Permission helper functions 
 */
const usePermission = () => {
  const permissions = useSelector(selectUserPermissions);
  const screenAccess = useSelector(selectUserScreenAccess);
  const isAdmin = useSelector(selectIsAdmin);
  const role = useSelector(selectUserRole);

  // Log the current permissions state for debugging
  console.log('Permission Hook State:', { 
    isAdmin, 
    role, 
    permissions: permissions || [], 
    screenAccess: screenAccess || [] 
  });

  /**
   * Check if user has a specific permission
   * 
   * @param {string} permission - Permission to check
   * @returns {boolean} - Whether user has permission
   */
  const hasPermission = (permission) => {
    if (isAdmin) {
      console.log(`Permission check: ${permission} - GRANTED (Admin bypass)`);
      return true;
    }
    if (!permission) {
      console.log(`Permission check: empty permission - DENIED`);
      return false;
    }
    
    const hasAccess = (permissions || []).includes(permission) || 
                      (permissions || []).includes('all');
    
    console.log(`Permission check: ${permission} - ${hasAccess ? 'GRANTED' : 'DENIED'} (Available: ${permissions || []})`);
    return hasAccess;
  };

  /**
   * Check if user has access to a specific screen
   * 
   * @param {string} screen - Screen to check
   * @returns {boolean} - Whether user has access
   */
  const hasScreenAccess = (screen) => {
    if (isAdmin) {
      console.log(`Screen access check: ${screen} - GRANTED (Admin bypass)`);
      return true;
    }
    if (!screen) {
      console.log(`Screen access check: empty screen - DENIED`);
      return false;
    }
    
    const hasAccess = (screenAccess || []).includes(screen) || 
                      (permissions || []).includes('all');
    
    console.log(`Screen access check: ${screen} - ${hasAccess ? 'GRANTED' : 'DENIED'} (Available: ${screenAccess || []})`);
    return hasAccess;
  };

  /**
   * Check if user has access to a resource with a specific permission
   * 
   * @param {string} resource - Resource to check
   * @param {string} permission - Permission to check
   * @returns {boolean} - Whether user has resource permission
   */
  const hasResourcePermission = (resource, permission) => {
    if (isAdmin) {
      console.log(`Resource permission check: ${resource}_${permission} - GRANTED (Admin bypass)`);
      return true;
    }
    if (!resource || !permission) {
      console.log(`Resource permission check: ${resource}_${permission} - DENIED (Missing parameters)`);
      return false;
    }
    
    const resourcePermission = `${resource}_${permission}`;
    const hasAccess = (permissions || []).includes(resourcePermission) || 
                     (permissions || []).includes('all') ||
                     (permissions || []).includes(permission);
    
    console.log(`Resource permission check: ${resource}_${permission} - ${hasAccess ? 'GRANTED' : 'DENIED'} (Available: ${permissions || []})`);
    return hasAccess;
  };

  /**
   * Check if user has a specific role
   * 
   * @param {string|string[]} roles - Role(s) to check
   * @returns {boolean} - Whether user has one of the roles
   */
  const hasRole = (roles) => {
    if (isAdmin) {
      console.log(`Role check: ${JSON.stringify(roles)} - GRANTED (Admin bypass)`);
      return true;
    }
    
    const roleList = Array.isArray(roles) ? roles : [roles];
    const hasTheRole = roleList.includes(role);
    
    console.log(`Role check: ${JSON.stringify(roles)} - ${hasTheRole ? 'GRANTED' : 'DENIED'} (Current role: ${role})`);
    return hasTheRole;
  };

  /**
   * Comprehensive check for access to a screen and permission
   * 
   * @param {string} screen - Screen to check
   * @param {string} permission - Permission to check
   * @param {string} resource - Optional resource to check
   * @returns {boolean} - Whether user has access 
   */
  const hasAccess = (screen, permission, resource) => {
    if (isAdmin) {
      console.log(`Access check: ${screen}/${permission}/${resource} - GRANTED (Admin bypass)`);
      return true;
    }
    
    const screenCheck = hasScreenAccess(screen);
    const permissionCheck = resource 
      ? hasResourcePermission(resource, permission)
      : hasPermission(permission);
    
    const hasTheAccess = screenCheck && permissionCheck;
    console.log(`Access check: ${screen}/${permission}/${resource} - ${hasTheAccess ? 'GRANTED' : 'DENIED'}`);
    return hasTheAccess;
  };

  return {
    hasPermission,
    hasScreenAccess,
    hasResourcePermission,
    hasRole,
    hasAccess,
    isAdmin,
    role,
    permissions: permissions || [],
    screenAccess: screenAccess || []
  };
};

export default usePermission; 