import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiArrowLeft, FiInfo, FiAlertTriangle, FiUserX } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import useRole from '../../hooks/useRole';

const Unauthorized = () => {
  const [showDebug, setShowDebug] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(state => state.auth.user);
  const role = useSelector(state => state.auth.role);
  const permissions = useSelector(state => state.auth.permissions);
  const screenAccess = useSelector(state => state.auth.screenAccess);
  const isAdmin = useSelector(state => state.auth.isAdmin);
  const { isInactive } = useRole();
  
  // Get reason from location state if available
  const reason = location.state?.reason;
  const customMessage = location.state?.message;
  
  // Function to check permissions and fix common issues
  const checkAndFixPermissions = () => {
    fetch('http://localhost:8000/api/v1/auth/check-permissions', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    .then(response => response.json())
    .then(data => {
      console.log('Permission check result:', data);
      setShowDebug(true);
    })
    .catch(err => {
      console.error('Failed to check permissions:', err);
    });
  };

  // Determine error icon and message based on reason
  let ErrorIcon = FiLock;
  let errorTitle = 'Access Denied';
  let errorMessage = 'You don\'t have permission to access this resource. Please contact your administrator if you believe this is a mistake.';
  
  if (reason === 'inactive_role' || isInactive) {
    ErrorIcon = FiUserX;
    errorTitle = 'Inactive Role';
    errorMessage = customMessage || 'Your role is currently inactive. Please contact your administrator for assistance.';
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-lg"
      >
        <div className="text-center">
          <div className="flex justify-center">
            <div className="rounded-full bg-red-100 p-4">
              <ErrorIcon className="h-12 w-12 text-red-600" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">{errorTitle}</h2>
          <p className="mt-2 text-sm text-gray-600">
            {errorMessage}
          </p>
          
          {showDebug && (
            <div className="mt-4 bg-yellow-50 p-4 rounded-md text-left">
              <div className="flex items-center mb-2">
                <FiInfo className="text-yellow-600 mr-2" />
                <span className="font-semibold text-yellow-700">Debug Information</span>
              </div>
              <div className="text-xs space-y-1 text-yellow-800">
                <p><span className="font-medium">User:</span> {user?.username || 'Not available'}</p>
                <p><span className="font-medium">Role:</span> {role || 'None'}</p>
                <p><span className="font-medium">Role Status:</span> {isInactive ? 'Inactive' : 'Active'}</p>
                <p><span className="font-medium">Admin:</span> {isAdmin ? 'Yes' : 'No'}</p>
                <p><span className="font-medium">Permissions:</span> {permissions?.length ? permissions.join(', ') : 'None'}</p>
                <p><span className="font-medium">Screen Access:</span> {screenAccess?.length ? screenAccess.join(', ') : 'None'}</p>
              </div>
              
              <div className="mt-3 flex justify-center">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Try Dashboard
                </button>
              </div>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-orange-50 border-l-4 border-orange-400 text-orange-700">
            <div className="flex">
              <FiAlertTriangle className="h-5 w-5 text-orange-400 mr-2" />
              <p className="text-sm">
                If you were unexpectedly redirected here, it may be due to a permission issue. Try reloading the page or signing out and back in.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="group relative w-auto flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                <FiArrowLeft className="h-5 w-5 text-primary-400 group-hover:text-primary-300" />
              </span>
              Back to Dashboard
            </Link>
            
            <button
              onClick={checkAndFixPermissions}
              className="text-sm font-medium text-primary-600 hover:text-primary-800"
            >
              Debug Permissions
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Unauthorized; 