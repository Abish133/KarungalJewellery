import React from 'react';
import usePermission from '../../hooks/usePermission';

/**
 * Component that conditionally renders its children based on user permissions, roles, and screen access
 */
const PermissionGuard = ({
  requiredPermission = null,
  requiredScreen = null,
  resourceType = null,
  requiredRole = null,
  fallback = null,
  children
}) => {
  const { 
    isAdmin, 
    hasPermission, 
    hasScreenAccess, 
    hasResourcePermission, 
    hasRole,
    hasAccess
  } = usePermission();

  // Admin users bypass all permission checks - always return children first
  if (isAdmin) {
    return children;
  }

  // Check role if required
  if (requiredRole && !hasRole(requiredRole)) {
    return fallback;
  }

  // Use combined check if both screen and permission are required
  if (requiredScreen && requiredPermission) {
    if (!hasAccess(requiredScreen, requiredPermission, resourceType)) {
      return fallback;
    }
    return children;
  }

  // Individual checks
  // Check screen access
  if (requiredScreen && !hasScreenAccess(requiredScreen)) {
    return fallback;
  }

  // Check resource-specific permission
  if (requiredPermission && resourceType) {
    if (!hasResourcePermission(resourceType, requiredPermission)) {
      return fallback;
    }
  }
  // Check general permission
  else if (requiredPermission) {
    if (!hasPermission(requiredPermission)) {
      return fallback;
    }
  }

  // All checks passed, render children
  return children;
};

export default PermissionGuard; 