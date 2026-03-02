// import { createSlice } from '@reduxjs/toolkit';

// const initialState = {
//   user: null,
//   token: localStorage.getItem('token') || null,
//   isAuthenticated: !!localStorage.getItem('token'),
//   isLoading: false,
//   error: null,
//   // Store permissions and screen access separately for quick access
//   permissions: JSON.parse(localStorage.getItem('permissions') || '[]'),
//   screenAccess: JSON.parse(localStorage.getItem('screenAccess') || '[]'),
//   isAdmin: localStorage.getItem('isAdmin') === 'true',
//   role: localStorage.getItem('role') || null,
//   roleIsDeleted: localStorage.getItem('roleIsDeleted') === 'true' || false
// };

// const authSlice = createSlice({
//   name: 'auth',
//   initialState,
//   reducers: {
//     setCredentials: (state, action) => {
//       const { userData, authData, roleData, accessToken: token, refreshToken } = action.payload;
//       state.user = userData;
//       state.token = token;
//       state.isAuthenticated = true;
//       state.permissions = roleData?.permissions || [];
//       state.screenAccess = roleData?.screen_access || [];
//       state.isAdmin = userData?.type === 'Admin';
//       state.role = roleData?.role_name || null;
//       state.roleIsDeleted = roleData?.is_deleted || false;
      
//       // Store in localStorage for persistence
//       localStorage.setItem('token', token);
//       // Store refresh token if available
//       if (refreshToken) {
//         localStorage.setItem('refreshToken', refreshToken);
//       }
//       localStorage.setItem('permissions', JSON.stringify(roleData?.permissions || []));
//       localStorage.setItem('screenAccess', JSON.stringify(roleData?.screen_access || []));
//       localStorage.setItem('isAdmin', userData?.type === 'Admin' ? 'true' : 'false');
//       localStorage.setItem('role', roleData?.role_name || '');
//       localStorage.setItem('roleIsDeleted', roleData?.is_deleted ? 'true' : 'false');
      
//       // Store additional user details for better persistence
//       if (userData?.id) localStorage.setItem('userId', userData.id);
//       if (userData?.username) localStorage.setItem('username', userData.username);
//       if (userData?.full_name) localStorage.setItem('fullName', userData.full_name);
//       if (userData?.email) localStorage.setItem('email', userData.email);
//     },
//     // logOut: (state) => {
//     //   state.user = null;
//     //   state.token = null;
//     //   state.isAuthenticated = false;
//     //   state.permissions = [];
//     //   state.screenAccess = [];
//     //   state.isAdmin = false;
//     //   state.role = null;
//     //   state.roleIsDeleted = false;
      
//     //   // Clear localStorage
//     //   localStorage.removeItem('token');
//     //   localStorage.removeItem('refreshToken');
//     //   localStorage.removeItem('permissions');
//     //   localStorage.removeItem('screenAccess');
//     //   localStorage.removeItem('isAdmin');
//     //   localStorage.removeItem('role');
//     //   localStorage.removeItem('roleIsDeleted');
//     //   localStorage.removeItem('userId');
//     //   localStorage.removeItem('username');
//     //   localStorage.removeItem('fullName');
//     //   localStorage.removeItem('email');
//     // },
    
//     logOut: (state) => {
//       state.user = null;
//       state.token = null;
//       state.isAuthenticated = false;
//       state.permissions = [];
//       state.screenAccess = [];
//       state.isAdmin = false;
//       state.role = null;
//       state.roleIsDeleted = false;
//       state.error = null; // Clear any error messages during logout
      
//       // Clear localStorage
//       localStorage.removeItem('token');
//       localStorage.removeItem('refreshToken');
//       localStorage.removeItem('permissions');
//       localStorage.removeItem('screenAccess');
//       localStorage.removeItem('isAdmin');
//       localStorage.removeItem('role');
//       localStorage.removeItem('roleIsDeleted');
//       localStorage.removeItem('userId');
//       localStorage.removeItem('username');
//       localStorage.removeItem('fullName');
//       localStorage.removeItem('email');
//     },

//     setError: (state, action) => {
//       state.error = action.payload;
//       state.isLoading = false;
//     },
//     setLoading: (state, action) => {
//       state.isLoading = action.payload;
//     },
//     updateUserData: (state, action) => {
//       // Handle both old and new formats for backward compatibility
//       const { userData, roleData } = action.payload;
      
//       if (userData) {
//         state.user = { ...state.user, ...userData };
//         state.isAdmin = userData.type === 'Admin';
        
//         // Update localStorage for user data
//         if (userData.id) localStorage.setItem('userId', userData.id);
//         if (userData.username) localStorage.setItem('username', userData.username);
//         if (userData.full_name) localStorage.setItem('fullName', userData.full_name);
//         if (userData.email) localStorage.setItem('email', userData.email);
//         localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
//       }
      
//       if (roleData) {
//         state.permissions = roleData.permissions || [];
//         state.screenAccess = roleData.screen_access || [];
//         state.role = roleData.role_name;
//         state.roleIsDeleted = roleData.is_deleted || false;
        
//         // Update localStorage for role data
//         localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
//         localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
//         localStorage.setItem('role', roleData.role_name || '');
//         localStorage.setItem('roleIsDeleted', roleData.is_deleted ? 'true' : 'false');
//       }
      
//       // Handle legacy format for backward compatibility
//       if (action.payload.permissions) {
//         state.permissions = action.payload.permissions;
//         localStorage.setItem('permissions', JSON.stringify(action.payload.permissions));
//       }
//       if (action.payload.screen_access) {
//         state.screenAccess = action.payload.screen_access;
//         localStorage.setItem('screenAccess', JSON.stringify(action.payload.screen_access));
//       }
//       if (action.payload.isAdmin !== undefined) {
//         state.isAdmin = action.payload.isAdmin;
//         localStorage.setItem('isAdmin', action.payload.isAdmin ? 'true' : 'false');
//       }
//       if (action.payload.role?.role_name) {
//         state.role = action.payload.role.role_name;
//         localStorage.setItem('role', action.payload.role.role_name);
//       }
//     }
//   },
// });

// export const { setCredentials, logOut, setError, setLoading, updateUserData } = authSlice.actions;

// export default authSlice.reducer;

// // Selectors
// export const selectCurrentUser = (state) => state.auth.user;
// export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
// export const selectAuthToken = (state) => state.auth.token;
// export const selectAuthError = (state) => state.auth.error;
// export const selectAuthLoading = (state) => state.auth.isLoading;
// export const selectUserPermissions = (state) => state.auth.permissions;
// export const selectUserScreenAccess = (state) => state.auth.screenAccess;
// export const selectIsAdmin = (state) => state.auth.isAdmin;
// export const selectUserRole = (state) => state.auth.role;
// export const selectRoleIsDeleted = (state) => state.auth.roleIsDeleted;

// // Role check helper selector
// export const selectHasRole = (role) => (state) => {
//   const roles = Array.isArray(role) ? role : [role];
//   return state.auth.isAdmin || roles.includes(state.auth.role);
// };

// // Permission check helper selectors
// export const selectHasPermission = (permission) => (state) => 
//   state.auth.isAdmin || state.auth.permissions.includes(permission) || state.auth.permissions.includes('all');

// export const selectHasScreenAccess = (screen) => (state) => 
//   state.auth.isAdmin || state.auth.screenAccess.includes(screen) || state.auth.permissions.includes('all');

// export const selectHasResourcePermission = (resource, permission) => (state) => {
//   const resourcePermission = `${resource}_${permission}`;
//   return state.auth.isAdmin || 
//     state.auth.permissions.includes(resourcePermission) || 
//     state.auth.permissions.includes('all') ||
//     state.auth.permissions.includes(permission);
// };

// // Combined permission checks
// export const selectHasAccess = (requiredScreen, requiredPermission, resourceType) => (state) => {
//   const hasScreenAccess = selectHasScreenAccess(requiredScreen)(state);
//   const hasPermission = resourceType 
//     ? selectHasResourcePermission(resourceType, requiredPermission)(state)
//     : selectHasPermission(requiredPermission)(state);
  
//   return state.auth.isAdmin || (hasScreenAccess && hasPermission);
// }; 























import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,
  // Store permissions and screen access separately for quick access
  permissions: JSON.parse(localStorage.getItem('permissions') || '[]'),
  screenAccess: JSON.parse(localStorage.getItem('screenAccess') || '[]'),
  isAdmin: localStorage.getItem('isAdmin') === 'true',
  role: localStorage.getItem('role') || null,
  roleIsDeleted: localStorage.getItem('roleIsDeleted') === 'true' || false
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { userData, authData, roleData, accessToken: token, refreshToken } = action.payload;
      state.user = userData;
      state.token = token;
      state.isAuthenticated = true;
      state.permissions = roleData?.permissions || [];
      state.screenAccess = roleData?.screen_access || [];
      state.isAdmin = userData?.type === 'Admin';
      state.role = roleData?.role_name || null;
      state.roleIsDeleted = roleData?.is_deleted || false;
      state.error = null; // Clear any errors on successful login
      
      // Store in localStorage for persistence
      localStorage.setItem('token', token);
      // Store refresh token if available
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('permissions', JSON.stringify(roleData?.permissions || []));
      localStorage.setItem('screenAccess', JSON.stringify(roleData?.screen_access || []));
      localStorage.setItem('isAdmin', userData?.type === 'Admin' ? 'true' : 'false');
      localStorage.setItem('role', roleData?.role_name || '');
      localStorage.setItem('roleIsDeleted', roleData?.is_deleted ? 'true' : 'false');
      
      // Store additional user details for better persistence
      if (userData?.id) localStorage.setItem('userId', userData.id);
      if (userData?.username) localStorage.setItem('username', userData.username);
      if (userData?.full_name) localStorage.setItem('fullName', userData.full_name);
      if (userData?.email) localStorage.setItem('email', userData.email);
    },
    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.permissions = [];
      state.screenAccess = [];
      state.isAdmin = false;
      state.role = null;
      state.roleIsDeleted = false;
      state.error = null; // Clear any error messages during logout
      state.isLoading = false; // Ensure loading state is reset
      
      // Clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('permissions');
      localStorage.removeItem('screenAccess');
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('role');
      localStorage.removeItem('roleIsDeleted');
      localStorage.removeItem('userId');
      localStorage.removeItem('username');
      localStorage.removeItem('fullName');
      localStorage.removeItem('email');
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    updateUserData: (state, action) => {
      // Handle both old and new formats for backward compatibility
      const { userData, roleData } = action.payload;
      
      if (userData) {
        state.user = { ...state.user, ...userData };
        state.isAdmin = userData.type === 'Admin';
        
        // Update localStorage for user data
        if (userData.id) localStorage.setItem('userId', userData.id);
        if (userData.username) localStorage.setItem('username', userData.username);
        if (userData.full_name) localStorage.setItem('fullName', userData.full_name);
        if (userData.email) localStorage.setItem('email', userData.email);
        localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
      }
      
      if (roleData) {
        state.permissions = roleData.permissions || [];
        state.screenAccess = roleData.screen_access || [];
        state.role = roleData.role_name;
        state.roleIsDeleted = roleData.is_deleted || false;
        
        // Update localStorage for role data
        localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
        localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
        localStorage.setItem('role', roleData.role_name || '');
        localStorage.setItem('roleIsDeleted', roleData.is_deleted ? 'true' : 'false');
      }
      
      // Handle legacy format for backward compatibility
      if (action.payload.permissions) {
        state.permissions = action.payload.permissions;
        localStorage.setItem('permissions', JSON.stringify(action.payload.permissions));
      }
      if (action.payload.screen_access) {
        state.screenAccess = action.payload.screen_access;
        localStorage.setItem('screenAccess', JSON.stringify(action.payload.screen_access));
      }
      if (action.payload.isAdmin !== undefined) {
        state.isAdmin = action.payload.isAdmin;
        localStorage.setItem('isAdmin', action.payload.isAdmin ? 'true' : 'false');
      }
      if (action.payload.role?.role_name) {
        state.role = action.payload.role.role_name;
        localStorage.setItem('role', action.payload.role.role_name);
      }
    }
  },
});

export const { setCredentials, logOut, setError, clearError, setLoading, updateUserData } = authSlice.actions;

export default authSlice.reducer;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthToken = (state) => state.auth.token;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthLoading = (state) => state.auth.isLoading;
export const selectUserPermissions = (state) => state.auth.permissions;
export const selectUserScreenAccess = (state) => state.auth.screenAccess;
export const selectIsAdmin = (state) => state.auth.isAdmin;
export const selectUserRole = (state) => state.auth.role;
export const selectRoleIsDeleted = (state) => state.auth.roleIsDeleted;

// Role check helper selector
export const selectHasRole = (role) => (state) => {
  const roles = Array.isArray(role) ? role : [role];
  return state.auth.isAdmin || roles.includes(state.auth.role);
};

// Permission check helper selectors
export const selectHasPermission = (permission) => (state) => 
  state.auth.isAdmin || state.auth.permissions.includes(permission) || state.auth.permissions.includes('all');

export const selectHasScreenAccess = (screen) => (state) => 
  state.auth.isAdmin || state.auth.screenAccess.includes(screen) || state.auth.permissions.includes('all');

export const selectHasResourcePermission = (resource, permission) => (state) => {
  const resourcePermission = `${resource}_${permission}`;
  return state.auth.isAdmin || 
    state.auth.permissions.includes(resourcePermission) || 
    state.auth.permissions.includes('all') ||
    state.auth.permissions.includes(permission);
};

// Combined permission checks
export const selectHasAccess = (requiredScreen, requiredPermission, resourceType) => (state) => {
  const hasScreenAccess = selectHasScreenAccess(requiredScreen)(state);
  const hasPermission = resourceType 
    ? selectHasResourcePermission(resourceType, requiredPermission)(state)
    : selectHasPermission(requiredPermission)(state);
  
  return state.auth.isAdmin || (hasScreenAccess && hasPermission);
};