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
import Setup from './pages/auth/Setup'
import SessionTimeout from './components/auth/SessionTimeout'

// Dashboard Pages
import Dashboard from './pages/dashboard/Dashboard'
import Categories from './pages/dashboard/Categories'
import Subcategories from './pages/dashboard/Subcategories'
import Rates from './pages/dashboard/Rates'
import Employees from './pages/dashboard/Employees'
import Roles from './pages/dashboard/Roles'
import Profile from './pages/dashboard/Profile'
import Settings from './pages/dashboard/Settings'
import Products from './pages/dashboard/Products'
import Store from './pages/dashboard/Store'
import FinanceTransaction from './pages/dashboard/FinanceTransaction'
import Returns from './pages/dashboard/Returns'
import Advances from './pages/dashboard/Advances'
import Reports from './pages/dashboard/Reports'
import Tags from './pages/dashboard/Tags'
import StockCheck from './pages/dashboard/StockCheck'
import Orders from './pages/dashboard/Orders'
import Schemes from './pages/dashboard/Schemes'
import StockTransfers from './pages/dashboard/StockTransfers'
import AuditLog from './pages/dashboard/AuditLog'
import Backup from './pages/dashboard/Backup'
import PurchaseReturns from './pages/dashboard/PurchaseReturns'
import OldGold from './pages/dashboard/OldGold'
import Girvi from './pages/dashboard/Girvi'
import Approvals from './pages/dashboard/Approvals'
import EInvoice from './pages/dashboard/EInvoice'
import Reminders from './pages/dashboard/Reminders'
import Vendors from './pages/dashboard/Vendors'
import { NotificationProvider } from './pages/dashboard/NotificationContext';

import VendorCreditSettlement from "./pages/dashboard/VendorCreditSettlement";
import CustomerSalesSettlement from "./pages/dashboard/CustomerSalesSettlement";
import Customers from "./pages/dashboard/Customer";
import SalesListPage from './pages/dashboard/SalesList'
import SalesPage from './pages/dashboard/SalesPage'
import UpdateSalePage from './pages/dashboard/UpdateSalesPage'
import SalesCreditSettlementPage from './pages/dashboard/SalesCredit'
import PrintSale from './pages/dashboard/Printsale'
import PurchaseListPage from "./pages/dashboard/PurchaseList";
import PurchaseMasterPage from "./pages/dashboard/PurchaseMaster";
import PurchaseViewPage from "./pages/dashboard/PurchaseView";

import UpdateEstimatePage from "./pages/dashboard/UpdateEstimatePage";
import EstimatePage from "./pages/dashboard/EstimatePage";
import EstimatesListPage from "./pages/dashboard/EstimatesList";
// Error Pages
import Unauthorized from './pages/errors/Unauthorized'

// Import the ProtectedRoute component
import ProtectedRoute from './components/auth/ProtectedRoute'
// import PurchaseListPage from './pages/dashboard/PurchaseList'
// import PurchaseViewPage from './pages/dashboard/PurchaseView'
import PurchasePage from './pages/dashboard/PurchaseMaster'

import PurchaseMaster from "./pages/dashboard/PurchaseMaster";
import Invoice from './pages/dashboard/Invoice'

// import EstimatesListPage from './pages/dashboard/EstimatesList'
// import EstimatePage from './pages/dashboard/EstimatePage'
// import UpdateEstimatePage from './pages/dashboard/UpdateEstimatePage'
import EstimateInvoice from './pages/dashboard/EstimateInvoice'
import EstimateViewInvoice from './pages/dashboard/EstimateViewInvoice'
import EstimateCreateInvoice from './pages/dashboard/EstimateCreateInvoice'
import CustomerEstimateSettlement from './pages/dashboard/CustomerEstimateSettlement'
import LoginStatus from './pages/dashboard/LoginStatus'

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
      <NotificationProvider>
        {/* Session timeout component */}
        {isAuthenticated && <SessionTimeout />}

        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/setup" element={<Setup />} />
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
          <Route path="financeTransaction" element={<ProtectedRoute requiredScreen="financeTransaction" requiredPermission="read" resource="financeTransaction"><FinanceTransaction /></ProtectedRoute>} />
          <Route path="returns" element={<ProtectedRoute requiredScreen="returns" requiredPermission="read" resource="returns"><Returns /></ProtectedRoute>} />
          <Route path="reports" element={<ProtectedRoute requiredScreen="reports" requiredPermission="read" resource="reports"><Reports /></ProtectedRoute>} />
          <Route path="tags" element={<ProtectedRoute requiredScreen="tags" requiredPermission="read" resource="tags"><Tags /></ProtectedRoute>} />
          <Route path="stock-check" element={<ProtectedRoute requiredScreen="stockcheck" requiredPermission="read" resource="stockcheck"><StockCheck /></ProtectedRoute>} />
          <Route path="orders" element={<ProtectedRoute requiredScreen="orders" requiredPermission="read" resource="orders"><Orders /></ProtectedRoute>} />
          <Route path="schemes" element={<ProtectedRoute requiredScreen="schemes" requiredPermission="read" resource="schemes"><Schemes /></ProtectedRoute>} />
          <Route path="transfers" element={<ProtectedRoute requiredScreen="transfers" requiredPermission="read" resource="transfers"><StockTransfers /></ProtectedRoute>} />
          <Route path="audit" element={<ProtectedRoute requiredScreen="audit" requiredPermission="read" resource="audit"><AuditLog /></ProtectedRoute>} />
          <Route path="backup" element={<ProtectedRoute requiredScreen="backup" requiredPermission="read" resource="backup"><Backup /></ProtectedRoute>} />
          <Route path="purchase-returns" element={<ProtectedRoute requiredScreen="purchasereturns" requiredPermission="read" resource="purchasereturns"><PurchaseReturns /></ProtectedRoute>} />
          <Route path="old-gold" element={<ProtectedRoute requiredScreen="oldgold" requiredPermission="read" resource="oldgold"><OldGold /></ProtectedRoute>} />
          <Route path="girvi" element={<ProtectedRoute requiredScreen="girvi" requiredPermission="read" resource="girvi"><Girvi /></ProtectedRoute>} />
          <Route path="approvals" element={<ProtectedRoute requiredScreen="approvals" requiredPermission="read" resource="approvals"><Approvals /></ProtectedRoute>} />
          <Route path="e-invoice" element={<ProtectedRoute requiredScreen="einvoice" requiredPermission="read" resource="einvoice"><EInvoice /></ProtectedRoute>} />
          <Route path="reminders" element={<ProtectedRoute requiredScreen="reminders" requiredPermission="read" resource="reminders"><Reminders /></ProtectedRoute>} />
          <Route path="advances" element={<ProtectedRoute requiredScreen="advances" requiredPermission="read" resource="advances"><Advances /></ProtectedRoute>} />

          <Route path="store" element={<ProtectedRoute requiredScreen="store" requiredPermission="read" resourceType="store"><Store /></ProtectedRoute>} />
          <Route path="categories" element={<ProtectedRoute requiredScreen="categories" requiredPermission="read" resource="category"><Categories /></ProtectedRoute>} />
          <Route path="subcategories" element={<ProtectedRoute requiredScreen="subcategories" requiredPermission="read" resource="subcategory"><Subcategories /></ProtectedRoute>} />
          <Route path="rates" element={<ProtectedRoute requiredScreen="rates" requiredPermission="read" resource="rate"><Rates /></ProtectedRoute>} />
          <Route
            path="purchases"
            element={
              <ProtectedRoute
                requiredScreen="purchases"
                requiredPermission="read"
                resource="purchase"
              >
                <PurchaseMaster />
              </ProtectedRoute>
            }
          />
 {/* <Route path="invoice/:saleId" element={<Invoice />} /> */}
 <Route path="invoice/:saleId" element={<Invoice />} />
          <Route path="vendor" element={<ProtectedRoute requiredScreen="vendor" requiredPermission="read" resourceType="vendor"><Vendors /></ProtectedRoute>} />

          <Route path="purchasemaster" element={<ProtectedRoute requiredScreen="purchasemaster" requiredPermission="read" resource="purchasemaster"><PurchaseMasterPage /></ProtectedRoute>} />
          <Route path="purchaseview" element={<ProtectedRoute requiredScreen="purchaseview" requiredPermission="read" resource="purchaseview"><PurchaseViewPage /></ProtectedRoute>} />
          {/* <Route path="vendor" element={<ProtectedRoute requiredScreen="vendor" requiredPermission="read" resourceType="vendor"><Vendors /></ProtectedRoute>} /> */}
          <Route path="vendorcreditsettlement" element={<ProtectedRoute requiredScreen="vendorcreditsettlement" requiredPermission="read" resource="vendorcreditsettlement"><VendorCreditSettlement /></ProtectedRoute>} />
          <Route path="purchaselist" element={<ProtectedRoute requiredScreen="purchaselist" requiredPermission="read" resource="purchaselist"><PurchaseListPage /></ProtectedRoute>} />
          <Route path="CustomerSalesSettlement" element={<ProtectedRoute requiredScreen="customerSalesSettlement" requiredPermission="read" resource="customersalessettlement"><CustomerSalesSettlement /></ProtectedRoute>} />
          <Route path="CustomerEstimateSettlement" element={<ProtectedRoute requiredScreen="customerestimatesettlement" requiredPermission="read" resource="customerestimatesettlement"><CustomerEstimateSettlement /></ProtectedRoute>} />
          <Route path="employees" element={<ProtectedRoute requiredScreen="employees" requiredPermission="read" resource="employee" requiredRole={["Admin", "Manager"]}><Employees /></ProtectedRoute>} />
          <Route path="roles" element={<ProtectedRoute requiredScreen="roles" requiredPermission="read" resource="role" requiredRole="Admin"><Roles /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="vendor" element={<ProtectedRoute requiredScreen="vendor" requiredPermission="read" resourceType="vendor"><Vendors /></ProtectedRoute>} />
          <Route path="vendor" element={<ProtectedRoute requiredScreen="vendor" requiredPermission="read" resourceType="vendor"><Vendors /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute requiredScreen="settings" requiredPermission="read" resource="setting"><Settings /></ProtectedRoute>} />
          <Route path="products" element={<ProtectedRoute requiredScreen="products" requiredPermission="read" resource="products"><Products /></ProtectedRoute>} />

          <Route path="products" element={<ProtectedRoute requiredScreen="products" requiredPermission="read" resource="products"><Products /></ProtectedRoute>} />

          <Route path="customer" element={<ProtectedRoute requiredScreen="customer" requiredPermission="read" resource="customer"><Customers /></ProtectedRoute>} />
          <Route path="saleslist" element={<ProtectedRoute requiredScreen="sales" requiredPermission="read" resource="saleslist"><SalesListPage /></ProtectedRoute>} />
          <Route path="salescreate" element={<ProtectedRoute requiredScreen="salescreate" requiredPermission="read" resource="salescreate"><SalesPage /></ProtectedRoute>} />
          <Route path="sales/:id" element={<ProtectedRoute requiredScreen="salesedit" requiredPermission="read" resource="salesedit"><UpdateSalePage /></ProtectedRoute>} />
          <Route path="salescredit" element={<ProtectedRoute requiredScreen="salescredit" requiredPermission="read" resource="salescredit"><SalesCreditSettlementPage /></ProtectedRoute>} />
          <Route path="print-sale/:id/:type" element={<ProtectedRoute requiredScreen="sales" requiredPermission="read" resource="sale"><PrintSale /></ProtectedRoute>} />
          <Route path="print-sale/:id/:type" element={<ProtectedRoute requiredScreen="sales" requiredPermission="read" resource="sale"><PrintSale /></ProtectedRoute>} />

          {/* Estimate Routes */}
          <Route path="estimateslist" element={<ProtectedRoute requiredScreen="estimate" requiredPermission="read" resource="estimateslist"><EstimatesListPage /></ProtectedRoute>} />
          <Route path="estimatecreate" element={<ProtectedRoute requiredScreen="estimatecreate" requiredPermission="read" resource="estimatecreate"><EstimatePage /></ProtectedRoute>} />
          <Route path="estimates/:id" element={<ProtectedRoute requiredScreen="estimatesedit" requiredPermission="read" resource="estimatesedit"><UpdateEstimatePage /></ProtectedRoute>} />
          <Route path="print-estimate/:id/:type" element={<ProtectedRoute requiredScreen="estimates" requiredPermission="read" resource="estimate"><PrintSale /></ProtectedRoute>} />
          <Route path="estimateslist" element={<ProtectedRoute requiredScreen="estimateslist" requiredPermission="read" resource="estimateslist"><EstimatesListPage /></ProtectedRoute>} />
          <Route path="estimate" element={<ProtectedRoute requiredScreen="estimate" requiredPermission="read" resource="estimate"><EstimatePage /></ProtectedRoute>} />
          <Route path="estimateedit/:id" element={<ProtectedRoute requiredScreen="estimateedit" requiredPermission="read" resource="estimateedit"><UpdateEstimatePage /></ProtectedRoute>} />
          <Route path="print-estimate/:id/:type" element={<ProtectedRoute requiredScreen="estimates" requiredPermission="read" resource="estimate"><PrintSale /></ProtectedRoute>} />
          {/* <Route path="/estimate-invoice/:estimateId" element={<EstimateInvoice />} />
          <Route path="/estimateviewinvoice/:estimateId" element={<ProtectedRoute requiredScreen="estimates" requiredPermission="read" resource="estimate"><EstimateViewInvoice /></ProtectedRoute>} /> */}
        <Route path="/estimate-invoice" element={<EstimateInvoice />} />
            <Route path="/estimateviewinvoice/:estimateId" element={<ProtectedRoute requiredScreen="estimates" requiredPermission="read" resource="estimate"><EstimateViewInvoice /></ProtectedRoute>} />
          <Route path="/estimate-invoice" element={<ProtectedRoute requiredScreen="estimates" requiredPermission="read" resource="estimate"><EstimateCreateInvoice /></ProtectedRoute>} />
        <Route path="/login-status" element={<ProtectedRoute requiredScreen="loginstatus" requiredPermission="read" resource="loginstatus"><LoginStatus /></ProtectedRoute>} />

        </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </NotificationProvider>
    </>

  )
}

export default App