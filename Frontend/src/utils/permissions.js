import { store } from '../store/store';

/**
 * Check if current user has a specific permission
 * @param {string} requiredPermission - The permission to check for (read, write, delete, admin)
 * @returns {boolean} - Whether the user has the permission
 */
export const hasPermission = (requiredPermission) => {
  // Get permissions from Redux store
  const state = store.getState();
  const storePermissions = state.auth.permissions;
  
  // Fallback to localStorage if store permissions are empty
  const localStoragePermissions = JSON.parse(localStorage.getItem('permissions') || '[]');
  const permissions = storePermissions.length > 0 ? storePermissions : localStoragePermissions;
  
  const role = state.auth.role || localStorage.getItem('role');
  const isAdmin = state.auth.isAdmin || localStorage.getItem('isAdmin') === 'true';
  
  // Debug output
  console.log('Permission check:', {
    requiredPermission,
    permissions,
    role,
    isAdmin
  });
  
  // Admin role or admin permission includes all permissions
  if (role === 'Admin' || isAdmin || permissions.includes('admin')) {
    console.log('User has admin role/permission - all permissions granted');
    return true;
  }
  
  // Direct check for the required permission
  const hasRequiredPermission = permissions.includes(requiredPermission) || permissions.includes('all');
  console.log(`User ${hasRequiredPermission ? 'has' : 'does not have'} ${requiredPermission} permission`);
  
  return hasRequiredPermission;
};

/**
 * Check if current user has access to a specific screen
 * @param {string} screenId - The screen ID to check access for
 * @returns {boolean} - Whether the user has access to the screen
 */
export const hasScreenAccess = (screenId) => {
  const state = store.getState();
  const storeScreenAccess = state.auth.screenAccess;
  
  // Fallback to localStorage if store screen access is empty
  const localStorageScreenAccess = JSON.parse(localStorage.getItem('screenAccess') || '[]');
  const screenAccess = storeScreenAccess.length > 0 ? storeScreenAccess : localStorageScreenAccess;
  
  const isAdmin = state.auth.isAdmin || localStorage.getItem('isAdmin') === 'true';
  
  // Admin has access to all screens
  if (isAdmin) {
    return true;
  }
  
  return screenAccess.includes(screenId);
}; 