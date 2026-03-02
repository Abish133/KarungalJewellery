import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { 
  selectIsAuthenticated, 
  selectCurrentUser, 
  selectHasPermission, 
  selectHasScreenAccess,
  selectHasResourcePermission,
  selectIsAdmin,
  selectHasRole,
  selectHasAccess,
  setCredentials,
  logOut
} from './store/slices/authSlice'
import { useLazyVerifyTokenQuery } from './store/api/authApi'
import { toast } from 'react-hot-toast'
import useRole from './hooks/useRole'

// Layouts
import DashboardLayout from './components/layout/DashboardLayout'
import AuthLayout from './components/layout/AuthLayout'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import SessionTimeout from './components/auth/SessionTimeout'

// Dashboard Pages
import Dashboard from './pages/dashboard/Dashboard'
import Categories from './pages/dashboard/Categories'
import Subcategories from './pages/dashboard/Subcategories'
import Rates from './pages/dashboard/Rates'
import Employees from './pages/dashboard/Employees'
import Roles from './pages/dashboard/Roles'
import Sales from './pages/dashboard/Sales'
import AddSale from './pages/dashboard/AddSale'
import Profile from './pages/dashboard/Profile'
import Settings from './pages/dashboard/Settings'
import PrintSale from './pages/dashboard/PrintSale'

// Error Pages
import Unauthorized from './pages/errors/Unauthorized'

// Import the ProtectedRoute component
import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  const [verifyToken, { isLoading: isVerifying }] = useLazyVerifyTokenQuery()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const [isInitializing, setIsInitializing] = useState(true)
  const dispatch = useDispatch()
  const { isInactive } = useRole()

  // Effect to handle inactive role
  useEffect(() => {
    if (isAuthenticated && isInactive) {
      toast.error('Your role is inactive. Please contact an administrator.')
      dispatch(logOut())
    }
  }, [isAuthenticated, isInactive, dispatch])

  useEffect(() => {
    // Verify token on app initialization if token exists in local storage
    const storedToken = localStorage.getItem('token')
    
    const initializeAuth = async () => {
      if (storedToken) {
        try {
          // First ensure we have the token in Redux state
          // Helper function to reliably determine if a role is deleted
          const isRoleInactive = (roleStatus) => {
            // Make it more clear what value we're checking
            console.log('Checking role status in App init:', { 
              roleStatus, 
              roleStatusType: typeof roleStatus 
            });
            
            // Be very precise about what counts as inactive
            // Only these exact values should trigger a logout
            return roleStatus === true || 
                  roleStatus === 'true' || 
                  roleStatus === 1 || 
                  roleStatus === '1';
          };
          
          const permissions = JSON.parse(localStorage.getItem('permissions') || '["read"]')
          const screenAccess = JSON.parse(localStorage.getItem('screenAccess') || '["dashboard"]')
          const isAdmin = localStorage.getItem('isAdmin') === 'true'
          const role = localStorage.getItem('role') || 'User'
          const roleIsDeletedValue = localStorage.getItem('roleIsDeleted');
          const roleIsDeleted = isRoleInactive(roleIsDeletedValue);
          
          console.log('Initializing auth with stored data:', { permissions, screenAccess, isAdmin, role, roleIsDeleted })
          
          // If role is inactive, just log out instead of showing app with expired credentials
          if (roleIsDeleted) {
            console.log('Role is inactive, logging out immediately')
            dispatch(logOut())
            toast.error('Your role is inactive. Please contact an administrator.')
            setIsInitializing(false)
            return
          }
          
          // Pre-populate the auth state with localStorage values to prevent flicker
          dispatch(setCredentials({
            accessToken: storedToken,
            userData: {
              id: localStorage.getItem('userId'),
              username: localStorage.getItem('username'),
              full_name: localStorage.getItem('fullName'),
              email: localStorage.getItem('email'),
              type: isAdmin ? 'Admin' : 'User'
            },
            roleData: {
              role_name: role,
              permissions,
              screen_access: screenAccess,
              is_deleted: roleIsDeleted
            }
          }))
          
          // Then verify with server to get fresh data
          await verifyToken().unwrap()
        } catch (error) {
          console.error('Token verification error:', error)
          
          // Only log out on specific auth errors (401, 403)
          if (error?.error?.status === 401 || error?.error?.status === 403) {
            toast.error('Session expired. Please login again.')
            dispatch(logOut())
          }
        }
      }
      
      setIsInitializing(false)
    }
    
    initializeAuth()
  }, [verifyToken, dispatch])

  // Show loading indicator while checking auth status
  if (isInitializing || isVerifying) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        <p className="ml-3 text-gray-600">Loading your session...</p>
      </div>
    )
  }

  return (
    <>
      {/* Session timeout component */}
      {isAuthenticated && <SessionTimeout />}
      
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
        </Route>

        {/* Dashboard Routes */}
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<ProtectedRoute requiredScreen="dashboard" requiredPermission="read" resource="dashboard"><Dashboard /></ProtectedRoute>} />
          <Route path="categories" element={<ProtectedRoute requiredScreen="categories" requiredPermission="read" resource="category"><Categories /></ProtectedRoute>} />
          <Route path="subcategories" element={<ProtectedRoute requiredScreen="subcategories" requiredPermission="read" resource="subcategory"><Subcategories /></ProtectedRoute>} />
          <Route path="rates" element={<ProtectedRoute requiredScreen="rates" requiredPermission="read" resource="rate"><Rates /></ProtectedRoute>} />
          <Route path="employees" element={<ProtectedRoute requiredScreen="employees" requiredPermission="read" resource="employee" requiredRole={["Admin", "Manager"]}><Employees /></ProtectedRoute>} />
          <Route path="roles" element={<ProtectedRoute requiredScreen="roles" requiredPermission="read" resource="role" requiredRole="Admin"><Roles /></ProtectedRoute>} />
          <Route path="sales" element={<ProtectedRoute requiredScreen="sales" requiredPermission="read" resource="sale"><Sales /></ProtectedRoute>} />
          <Route path="sales/add" element={<ProtectedRoute requiredScreen="sales" requiredPermission="write" resource="sale"><AddSale /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute requiredScreen="settings" requiredPermission="read" resource="setting"><Settings /></ProtectedRoute>} />
          <Route path="print-sale/:id/:type" element={<ProtectedRoute requiredScreen="sales" requiredPermission="read" resource="sale"><PrintSale /></ProtectedRoute>} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
--------------------------------------------------------------------------------------------------------------



----------------------------------------------------------------------------------





