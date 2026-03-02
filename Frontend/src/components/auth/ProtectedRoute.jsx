import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../store/slices/authSlice';
import usePermission from '../../hooks/usePermission';
import useRole from '../../hooks/useRole';
import React, { useEffect } from 'react';

/**
 * Protected route component that checks authentication and permissions
 * 
 * @param {Object} props - Component props
 * @param {JSX.Element} props.children - Child components to render if authorized
 * @param {string} [props.requiredPermission] - Permission required to access the route
 * @param {string} [props.requiredRole] - Role required to access the route
 * @param {string} [props.requiredScreen] - Screen access required for the route
 * @returns {JSX.Element} - The protected route
 */
const ProtectedRoute = ({ 
  children, 
  requiredPermission, 
  requiredRole,
  requiredScreen,
  resource,
}) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();
  const { 
    hasPermission, 
    hasRole, 
    hasScreenAccess,
    hasResourcePermission,
    isAdmin,
    role,
    permissions,
    screenAccess 
  } = usePermission();
  const { isInactive } = useRole();

  // Add debugging for permissions
  useEffect(() => {
    console.log('ProtectedRoute Auth Debug:', {
      route: location.pathname,
      isAuthenticated,
      isAdmin,
      role,
      roleInactive: isInactive,
      permissions,
      screenAccess,
      requiredPermission,
      requiredRole,
      requiredScreen,
      resource
    });
  }, [location.pathname, isAuthenticated, isAdmin, role, isInactive, permissions, screenAccess, requiredPermission, requiredRole, requiredScreen, resource]);

  // First check if user is authenticated
  if (!isAuthenticated) {
    console.log('ProtectedRoute: Not authenticated, redirecting to login');
    // Redirect to login and save the location they were trying to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }



  // Admin users bypass all permission checks
  if (isAdmin) {
    console.log('ProtectedRoute: User is admin, bypassing permission checks');
    return children;
  }

  // Check for required permissions
  if (requiredPermission) {
    if (resource) {
      const hasAccess = hasResourcePermission(resource, requiredPermission);
      if (!hasAccess) {
        console.log(`ProtectedRoute: Missing resource permission '${requiredPermission}' for resource '${resource}'`);
        return <Navigate to="/unauthorized" replace />;
      }
    } else if (!hasPermission(requiredPermission)) {
      console.log(`ProtectedRoute: Missing permission '${requiredPermission}'`);
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Check for required screen access
  if (requiredScreen && !hasScreenAccess(requiredScreen)) {
    console.log(`ProtectedRoute: Missing screen access for '${requiredScreen}'`);
    return <Navigate to="/unauthorized" replace />;
  }

  // Check for required role
  if (requiredRole && !hasRole(requiredRole)) {
    console.log(`ProtectedRoute: Missing required role '${requiredRole}', current role is '${role}'`);
    return <Navigate to="/unauthorized" replace />;
  }

  // User passed all checks, render the protected component
  console.log('ProtectedRoute: All checks passed, rendering content');
  return children;
};

export default ProtectedRoute; 