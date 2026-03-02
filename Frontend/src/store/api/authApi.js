// import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// import { setCredentials, logOut, setError, clearError, setLoading, updateUserData } from '../slices/authSlice';

// // Authentication API - connects to our backend
// export const authApi = createApi({
//   reducerPath: 'authApi',
//   baseQuery: fetchBaseQuery({ 
//     baseUrl: 'http://localhost:8000/api',
//     prepareHeaders: (headers, { getState }) => {
//       // Get token from state if it exists
//       const token = getState().auth.token;
//       if (token) {
//         headers.set('authorization', `Bearer ${token}`);
//       }
//       return headers;
//     },
//   }),
//   endpoints: (builder) => ({
//     login: builder.mutation({
//       query: (credentials) => ({
//         url: '/auth/login',
//         method: 'POST',
//         body: credentials,
//       }),
//       transformResponse: (response) => {
//         console.log('Login API Response:', response);
        
//         // Process response data from our backend format
//         if (response.status === 'success') {
//           const responseData = response.data;
          
//           // Extract user data from the response
//           const user = responseData.user || {};
          
//           // Extract userData directly from user object
//           const userData = {
//             id: user.employee_id,
//             email: user.email,
//             username: user.username,
//             full_name: user.full_name,
//             role_id: user.role?.role_id,
//             type: user.isAdmin ? 'Admin' : 'User',
//             store_id: user.store_id // Added store_id
       
//           };
          
//           console.log('Role data in API response:', { 
//             role_id: user.role?.role_id, 
//             role_name: user.role?.role_name,
//             is_deleted: user.role?.is_deleted,
//             is_deleted_type: typeof user.role?.is_deleted,
//             permissions: user.permissions,
//             screen_access: user.screen_access
//           });
          
//           // Helper function to reliably determine if a role is deleted
//           const isRoleInactive = (roleData) => {
//             if (!roleData) return false;
            
//             // Log the role data structure to see what we're working with
//             console.log('Checking role inactive status:', {
//               roleData,
//               isDeletedValue: roleData.is_deleted,
//               isDeletedType: typeof roleData.is_deleted,
//               deletedAt: roleData.deleted_at
//             });
            
//             // Be very specific about what counts as inactive
//             return roleData.is_deleted === true || 
//                    roleData.is_deleted === 1 || 
//                    roleData.is_deleted === '1' ||
//                    roleData.deleted_at !== null && roleData.deleted_at !== undefined;
//           };
          
//           // Extract roleData directly from user object
//           const roleData = {
//             role_id: user.role?.role_id,
//             role_name: user.role?.role_name || 'User',
//             permissions: user.permissions || [],
//             screen_access: user.screen_access || [],
//             // Use helper function to determine is_deleted status
//             is_deleted: isRoleInactive(user.role)
//           };
          
//           console.log('Transformed auth data:', { userData, roleData });
          
//           return {
//             userData,
//             roleData,
//             accessToken: responseData.accessToken,
//             refreshToken: responseData.refreshToken,
//             message: response.message || 'Login successful' // Capture success message
//           };
//         }
//         return {
//           ...response,
//           message: response.message || 'An error occurred' // Ensure message exists
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           // Clear any previous errors
//           dispatch(clearError());
          
//           const { data } = await queryFulfilled;
//           console.log("Setting credentials with:", data);
          
//           // Check if role is inactive (is_deleted = true)
//           if (data.roleData && data.roleData.is_deleted) {
//             // Throw an error to trigger the catch block
//             throw {
//               error: {
//                 status: 403,
//                 data: {
//                   message: 'Your role is inactive. Please contact an administrator.',
//                   error: 'Role inactive'
//                 }
//               }
//             };
//           }
          
//           // Set success message if available
//           if (data.message) {
//             console.log('Success message:', data.message);
//           }
          
//           dispatch(setCredentials(data));
          
    
//           localStorage.setItem('storeId', data.userData.store_id || '');
   
          
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error("Login error:", error);
          
//           // Extract the message directly from the response if available
//           const errorMessage = error?.error?.data?.message || 
//                               (error?.error?.data?.error === 'Role inactive' ? 
//                                'Your role is inactive. Please contact an administrator.' : 
//                                'Login failed');
          
//           if (error?.error?.status === 403) {
//             if (error?.error?.data?.error === 'Role inactive') {
//               dispatch(setError('Your role is inactive. Please contact an administrator.'));
//             }
//           } else if (error?.error?.status === 401) {
//             dispatch(setError(errorMessage || 'Invalid email or password.'));
//           } else if (error?.error?.status >= 500) {
//             dispatch(setError('Server error. Please try again later.'));
//           } else if (error?.error?.status === 404) {
//             dispatch(setError('Service unavailable. Please check your connection.'));
//           } else {
//             dispatch(setError(errorMessage));
//           }
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     register: builder.mutation({
//       query: (userData) => ({
//         url: '/auth/register',
//         method: 'POST',
//         body: userData,
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Registration successful' : 'Registration failed')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           dispatch(clearError());
//           const { data } = await queryFulfilled;
          
//           if (data.message && data.status === 'success') {
//             console.log('Registration success:', data.message);
//           }
          
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error("Registration error:", error);
//           const errorMessage = error?.error?.data?.message || 'Registration failed';
//           dispatch(setError(errorMessage));
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     resetPassword: builder.mutation({
//       query: (credentials) => ({
//         url: '/auth/reset-password',
//         method: 'POST',
//         body: credentials,
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Password reset successful' : 'Password reset failed')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           dispatch(clearError());
//           const { data } = await queryFulfilled;
          
//           if (data.message && data.status === 'success') {
//             console.log('Password reset success:', data.message);
//           }
          
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error("Reset password error:", error);
//           const errorMessage = error?.error?.data?.message || 'Password reset failed';
//           dispatch(setError(errorMessage));
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     forgotPassword: builder.mutation({
//       query: (payload) => ({
//         url: '/auth/forgot-password',
//         method: 'POST',
//         body: payload,
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Password reset email sent' : 'Request failed')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           dispatch(clearError());
//           const { data } = await queryFulfilled;
          
//           if (data.message && data.status === 'success') {
//             console.log('Forgot password success:', data.message);
//           }
          
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error("Forgot password error:", error);
//           const errorMessage = error?.error?.data?.message || 'Forgot password request failed';
//           dispatch(setError(errorMessage));
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     verifyToken: builder.query({
//       query: () => ({
//         url: '/auth/verify',
//         method: 'GET',
//       }),
//       keepUnusedDataFor: 5 * 60,
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Token verified' : 'Token verification failed')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           dispatch(clearError());
//           const { data } = await queryFulfilled;
//           console.log('Token verification response:', data);
          
//           if (data.status === 'success') {
//             if (data.data.userData && data.data.roleData) {
//               const { userData, roleData } = data.data;
              
//               if (roleData.is_deleted) {
//                 throw {
//                   error: {
//                     status: 403,
//                     data: {
//                       message: 'Your role is inactive. Please contact an administrator.',
//                       error: 'Role inactive'
//                     }
//                   }
//                 };
//               }
              
//               dispatch(setCredentials({
//                 userData,
//                 roleData,
//                 accessToken: localStorage.getItem('token'),
//               }));
              
       
//               localStorage.setItem('storeId', userData.store_id || '');
//               localStorage.setItem('userId', userData.id);
//               localStorage.setItem('username', userData.username);
//               localStorage.setItem('fullName', userData.full_name);
//               localStorage.setItem('email', userData.email);
//               localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
//               localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
//               localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
//               localStorage.setItem('role', roleData.role_name || '');
//             } else if (data.data.user) {
//               const user = data.data.user;
              
//               const userData = {
//                 id: user.employee_id,
//                 email: user.email,
//                 username: user.username,
//                 full_name: user.full_name,
//                 role_id: user.role?.role_id,
//                 type: user.isAdmin ? 'Admin' : 'User',
//                 store_id: user.store_id, // Added store_id
        
//               };
              
//               const isRoleInactive = (roleData) => {
//                 if (!roleData) return false;
                
//                 return roleData.is_deleted === true || 
//                        roleData.is_deleted === 1 || 
//                        roleData.is_deleted === '1' ||
//                        roleData.deleted_at !== null && roleData.deleted_at !== undefined;
//               };
              
//               const roleData = {
//                 role_id: user.role?.role_id,
//                 role_name: user.role?.role_name || 'User',
//                 permissions: user.permissions || [],
//                 screen_access: user.screen_access || [],
//                 is_deleted: isRoleInactive(user.role)
//               };
              
//               if (roleData.is_deleted) {
//                 throw {
//                   error: {
//                     status: 403,
//                     data: {
//                       message: 'Your role is inactive. Please contact an administrator.',
//                       error: 'Role inactive'
//                     }
//                   }
//                 };
//               }
              
//               dispatch(setCredentials({
//                 userData,
//                 roleData,
//                 accessToken: localStorage.getItem('token'),
//               }));
              
//               // Update localStorage with store_id and store_name
//               localStorage.setItem('storeId', userData.store_id || '');
       
//               localStorage.setItem('userId', userData.id);
//               localStorage.setItem('username', userData.username);
//               localStorage.setItem('fullName', userData.full_name);
//               localStorage.setItem('email', userData.email);
//               localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
//               localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
//               localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
//               localStorage.setItem('role', roleData.role_name || '');
//             } else {
//               console.warn('Unrecognized response format from verify endpoint:', data);
              
//               const fallbackUserData = {
//                 id: localStorage.getItem('userId'),
//                 username: localStorage.getItem('username'),
//                 full_name: localStorage.getItem('fullName'),
//                 email: localStorage.getItem('email'),
//                 type: 'User',
//                 store_id: localStorage.getItem('storeId') || '', // Added store_id
           
//               };
              
//               const fallbackRoleData = {
//                 role_name: 'User',
//                 permissions: ['read'],
//                 screen_access: ['dashboard'],
//                 is_deleted: false
//               };
              
//               dispatch(setCredentials({
//                 userData: fallbackUserData,
//                 roleData: fallbackRoleData,
//                 accessToken: localStorage.getItem('token'),
//               }));
//             }
            
//             if (data.message) {
//               console.log('Token verification:', data.message);
//             }
//           }
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error('Token verification failed:', error);
          
//           const errorMessage = error?.error?.data?.message || 'Token verification failed';
          
//           if (error?.error?.status === 401 || error?.error?.status === 403) {
//             if (error?.error?.data?.error === 'Role inactive') {
//               dispatch(setError('Your role is inactive. Please contact an administrator.'));
//               setTimeout(() => {
//                 dispatch(logOut());
//               }, 100);
//             } else {
//               dispatch(setError(errorMessage));
//               dispatch(logOut());
//             }
//           } else {
//             console.log('Using fallback authentication from localStorage');
//             dispatch(setError(errorMessage));
            
//             const permissions = JSON.parse(localStorage.getItem('permissions') || '["read"]');
//             const screenAccess = JSON.parse(localStorage.getItem('screenAccess') || '["dashboard"]');
//             const isAdmin = localStorage.getItem('isAdmin') === 'true';
//             const role = localStorage.getItem('role') || 'User';
            
//             if (localStorage.getItem('token')) {
//               const fallbackUserData = {
//                 id: localStorage.getItem('userId'),
//                 username: localStorage.getItem('username'),
//                 full_name: localStorage.getItem('fullName'),
//                 email: localStorage.getItem('email'),
//                 type: isAdmin ? 'Admin' : 'User',
//                 store_id: localStorage.getItem('storeId') || '', // Added store_id
             
//               };
              
//               const fallbackRoleData = {
//                 role_name: role,
//                 permissions: permissions,
//                 screen_access: screenAccess,
//                 is_deleted: false
//               };
              
//               dispatch(updateUserData({
//                 userData: fallbackUserData,
//                 roleData: fallbackRoleData
//               }));
//             }
//           }
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     refreshToken: builder.mutation({
//       query: (refreshToken) => ({
//         url: '/auth/refresh-token',
//         method: 'POST',
//         body: { token: refreshToken },
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Token refreshed' : 'Failed to refresh token')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           const { data } = await queryFulfilled;
//           if (data.status === 'success') {
//             if (data.data.roleData && data.data.roleData.is_deleted) {
//               throw {
//                 error: {
//                   status: 403,
//                   data: {
//                     message: 'Your role is inactive. Please contact an administrator.',
//                     error: 'Role inactive'
//                   }
//                 }
//               };
//             }
          
//             dispatch(setCredentials({
//               accessToken: data.data.accessToken,
//               userData: {
//                 ...data.data.userData,
//                 store_id: data.data.userData.store_id || '', // Ensure store_id
            
//               },
//               roleData: data.data.roleData
//             }));
            
//             // Update localStorage with store_id and store_name
//             localStorage.setItem('storeId', data.data.userData.store_id || '');
        
            
//             if (data.message) {
//               console.log('Token refresh:', data.message);
//             }
//           }
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error('Token refresh failed:', error);
//           const errorMessage = error?.error?.data?.message || 'Failed to refresh token';
          
//           if (error?.error?.status === 401 || error?.error?.status === 403) {
//             if (error?.error?.status === 403 && error?.error?.data?.error === 'Role inactive') {
//               dispatch(setError('Your role is inactive. Please contact an administrator.'));
//               setTimeout(() => {
//                 dispatch(logOut());
//               }, 100);
//             } else {
//               dispatch(setError(errorMessage));
//               dispatch(logOut());
//             }
//           } else {
//             dispatch(setError(errorMessage || 'Failed to refresh authentication. Please log in again.'));
//           }
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     getCurrentUser: builder.query({
//       query: () => ({
//         url: '/auth/me',
//         method: 'GET',
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'User data retrieved' : 'Failed to retrieve user data')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(setLoading(true));
//           const { data } = await queryFulfilled;
//           if (data.status === 'success') {
//             const employee = data.data;
            
//             const userData = {
//               id: employee.employee_id,
//               email: employee.email,
//               username: employee.username,
//               full_name: employee.full_name,
//               role_id: employee.role_id,
//               type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User',
//               store_id: employee.store_id, // Added store_id
          
//             };
            
//             const isRoleInactive = (roleData) => {
//               if (!roleData) return false;
              
//               return roleData.is_deleted === true || 
//                      roleData.is_deleted === 1 || 
//                      roleData.is_deleted === '1' ||
//                      roleData.deleted_at !== null && roleData.deleted_at !== undefined;
//             };
            
//             const roleData = employee.role ? {
//               role_id: employee.role.role_id,
//               role_name: employee.role.role_name,
//               permissions: employee.role.permissions || [],
//               screen_access: employee.role.screen_access || [],
//               is_deleted: isRoleInactive(employee.role)
//             } : null;
            
//             if (roleData && roleData.is_deleted) {
//               throw {
//                 error: {
//                   status: 403,
//                   data: {
//                     message: 'Your role is inactive. Please contact an administrator.',
//                     error: 'Role inactive'
//                   }
//                 }
//               };
//             }
            
//             dispatch(updateUserData({ userData, roleData }));
            
//             // Update localStorage with store_id and store_name
//             localStorage.setItem('storeId', userData.store_id || '');
       
            
//             if (data.message) {
//               console.log('Get current user:', data.message);
//             }
//           }
//           dispatch(setLoading(false));
//         } catch (error) {
//           console.error('Failed to get current user:', error);
//           const errorMessage = error?.error?.data?.message || 'Failed to retrieve user data';
          
//           if (error?.error?.status === 401) {
//             dispatch(setError(errorMessage));
//             dispatch(logOut());
//           } else if (error?.error?.status === 403) {
//             if (error?.error?.data?.error === 'Role inactive') {
//               dispatch(setError('Your role is inactive. Please contact an administrator.'));
//               setTimeout(() => {
//                 dispatch(logOut());
//               }, 100);
//             } else {
//               dispatch(logOut());
//             }
//           } else {
//             dispatch(setError(errorMessage));
//           }
//           dispatch(setLoading(false));
//         }
//       },
//     }),
//     logout: builder.mutation({
//       query: () => ({
//         url: '/auth/logout',
//         method: 'POST',
//       }),
//       transformResponse: (response) => {
//         return {
//           ...response,
//           message: response.message || (response.status === 'success' ? 'Logged out successfully' : 'Logout failed')
//         };
//       },
//       async onQueryStarted(arg, { dispatch, queryFulfilled }) {
//         try {
//           dispatch(clearError());
//           const { data } = await queryFulfilled;
          
//           if (data.message) {
//             console.log('Logout:', data.message);
//           }
          
//           // Clear store_id and store_name from localStorage on logout
//           localStorage.removeItem('storeId');
     
          
//           dispatch(logOut());
//         } catch (error) {
//           console.error("Logout API error:", error);
//           const errorMessage = error?.error?.data?.message || 'Logout failed on server but cleared locally';
          
//           console.log(errorMessage);
          
//           // Clear store_id and store_name from localStorage on logout
//           localStorage.removeItem('storeId');
   
          
//           dispatch(logOut());
//         }
//       },
//     }),
//   }),
// });

// export const {
//   useLoginMutation,
//   useRegisterMutation,
//   useResetPasswordMutation,
//   useForgotPasswordMutation,
//   useLazyVerifyTokenQuery,
//   useRefreshTokenMutation,
//   useLazyGetCurrentUserQuery,
//   useLogoutMutation,
// } = authApi;



import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { setCredentials, logOut, setError, clearError, setLoading, updateUserData } from '../slices/authSlice';

// Authentication API - connects to our backend
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get token from state if it exists
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  
  tagTypes: ['LoginStatus'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response) => {
        console.log('Login API Response:', response);
        
        // Process response data from our backend format
        if (response.status === 'success') {
          const responseData = response.data;
          
          // Extract user data from the response
          const user = responseData.user || {};
          
          // Extract userData directly from user object
          const userData = {
            id: user.employee_id,
            email: user.email,
            username: user.username,
            full_name: user.full_name,
            role_id: user.role?.role_id,
            type: user.isAdmin ? 'Admin' : 'User',
            store_id: user.store_id // Added store_id
       
          };
          
          console.log('Role data in API response:', { 
            role_id: user.role?.role_id, 
            role_name: user.role?.role_name,
            is_deleted: user.role?.is_deleted,
            is_deleted_type: typeof user.role?.is_deleted,
            permissions: user.permissions,
            screen_access: user.screen_access
          });
          
          // Helper function to reliably determine if a role is deleted
          const isRoleInactive = (roleData) => {
            if (!roleData) return false;
            
            // Log the role data structure to see what we're working with
            console.log('Checking role inactive status:', {
              roleData,
              isDeletedValue: roleData.is_deleted,
              isDeletedType: typeof roleData.is_deleted,
              deletedAt: roleData.deleted_at
            });
            
            // Be very specific about what counts as inactive
            return roleData.is_deleted === true || 
                   roleData.is_deleted === 1 || 
                   roleData.is_deleted === '1' ||
                   roleData.deleted_at !== null && roleData.deleted_at !== undefined;
          };
          
          // Extract roleData directly from user object
          const roleData = {
            role_id: user.role?.role_id,
            role_name: user.role?.role_name || 'User',
            permissions: user.permissions || [],
            screen_access: user.screen_access || [],
            // Use helper function to determine is_deleted status
            is_deleted: isRoleInactive(user.role)
          };
          
          console.log('Transformed auth data:', { userData, roleData });
          
          return {
            userData,
            roleData,
            accessToken: responseData.accessToken,
            refreshToken: responseData.refreshToken,
            message: response.message || 'Login successful' // Capture success message
          };
        }
        return {
          ...response,
          message: response.message || 'An error occurred' // Ensure message exists
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          // Clear any previous errors
          dispatch(clearError());
          
          const { data } = await queryFulfilled;
          console.log("Setting credentials with:", data);
          
          // Check if role is inactive (is_deleted = true)
          if (data.roleData && data.roleData.is_deleted) {
            // Throw an error to trigger the catch block
            throw {
              error: {
                status: 403,
                data: {
                  message: 'Your role is inactive. Please contact an administrator.',
                  error: 'Role inactive'
                }
              }
            };
          }
          
          // Set success message if available
          if (data.message) {
            console.log('Success message:', data.message);
          }
          
          dispatch(setCredentials(data));
          
    
          localStorage.setItem('storeId', data.userData.store_id || '');
   
          
          dispatch(setLoading(false));
        } catch (error) {
          console.error("Login error:", error);
          
          // Extract the message directly from the response if available
          const errorMessage = error?.error?.data?.message || 
                              (error?.error?.data?.error === 'Role inactive' ? 
                               'Your role is inactive. Please contact an administrator.' : 
                               'Login failed');
          
          if (error?.error?.status === 403) {
            if (error?.error?.data?.error === 'Role inactive') {
              dispatch(setError('Your role is inactive. Please contact an administrator.'));
            }
          } else if (error?.error?.status === 401) {
            dispatch(setError(errorMessage || 'Invalid email or password.'));
          } else if (error?.error?.status >= 500) {
            dispatch(setError('Server error. Please try again later.'));
          } else if (error?.error?.status === 404) {
            dispatch(setError('Service unavailable. Please check your connection.'));
          } else {
            dispatch(setError(errorMessage));
          }
          dispatch(setLoading(false));
        }
      },
       invalidatesTags: ['LoginStatus']
    }),
    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Registration successful' : 'Registration failed')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          dispatch(clearError());
          const { data } = await queryFulfilled;
          
          if (data.message && data.status === 'success') {
            console.log('Registration success:', data.message);
          }
          
          dispatch(setLoading(false));
        } catch (error) {
          console.error("Registration error:", error);
          const errorMessage = error?.error?.data?.message || 'Registration failed';
          dispatch(setError(errorMessage));
          dispatch(setLoading(false));
        }
      },
    }),
    resetPassword: builder.mutation({
      query: (credentials) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Password reset successful' : 'Password reset failed')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          dispatch(clearError());
          const { data } = await queryFulfilled;
          
          if (data.message && data.status === 'success') {
            console.log('Password reset success:', data.message);
          }
          
          dispatch(setLoading(false));
        } catch (error) {
          console.error("Reset password error:", error);
          const errorMessage = error?.error?.data?.message || 'Password reset failed';
          dispatch(setError(errorMessage));
          dispatch(setLoading(false));
        }
      },
    }),
    forgotPassword: builder.mutation({
      query: (payload) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: payload,
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Password reset email sent' : 'Request failed')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          dispatch(clearError());
          const { data } = await queryFulfilled;
          
          if (data.message && data.status === 'success') {
            console.log('Forgot password success:', data.message);
          }
          
          dispatch(setLoading(false));
        } catch (error) {
          console.error("Forgot password error:", error);
          const errorMessage = error?.error?.data?.message || 'Forgot password request failed';
          dispatch(setError(errorMessage));
          dispatch(setLoading(false));
        }
      },
    }),
    verifyToken: builder.query({
      query: () => ({
        url: '/auth/verify',
        method: 'GET',
      }),
      keepUnusedDataFor: 5 * 60,
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Token verified' : 'Token verification failed')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          dispatch(clearError());
          const { data } = await queryFulfilled;
          console.log('Token verification response:', data);
          
          if (data.status === 'success') {
            if (data.data.userData && data.data.roleData) {
              const { userData, roleData } = data.data;
              
              if (roleData.is_deleted) {
                throw {
                  error: {
                    status: 403,
                    data: {
                      message: 'Your role is inactive. Please contact an administrator.',
                      error: 'Role inactive'
                    }
                  }
                };
              }
              
              dispatch(setCredentials({
                userData,
                roleData,
                accessToken: localStorage.getItem('token'),
              }));
              
       
              localStorage.setItem('storeId', userData.store_id || '');
              localStorage.setItem('userId', userData.id);
              localStorage.setItem('username', userData.username);
              localStorage.setItem('fullName', userData.full_name);
              localStorage.setItem('email', userData.email);
              localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
              localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
              localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
              localStorage.setItem('role', roleData.role_name || '');
            } else if (data.data.user) {
              const user = data.data.user;
              
              const userData = {
                id: user.employee_id,
                email: user.email,
                username: user.username,
                full_name: user.full_name,
                role_id: user.role?.role_id,
                type: user.isAdmin ? 'Admin' : 'User',
                store_id: user.store_id, // Added store_id
        
              };
              
              const isRoleInactive = (roleData) => {
                if (!roleData) return false;
                
                return roleData.is_deleted === true || 
                       roleData.is_deleted === 1 || 
                       roleData.is_deleted === '1' ||
                       roleData.deleted_at !== null && roleData.deleted_at !== undefined;
              };
              
              const roleData = {
                role_id: user.role?.role_id,
                role_name: user.role?.role_name || 'User',
                permissions: user.permissions || [],
                screen_access: user.screen_access || [],
                is_deleted: isRoleInactive(user.role)
              };
              
              if (roleData.is_deleted) {
                throw {
                  error: {
                    status: 403,
                    data: {
                      message: 'Your role is inactive. Please contact an administrator.',
                      error: 'Role inactive'
                    }
                  }
                };
              }
              
              dispatch(setCredentials({
                userData,
                roleData,
                accessToken: localStorage.getItem('token'),
              }));
              
              // Update localStorage with store_id and store_name
              localStorage.setItem('storeId', userData.store_id || '');
       
              localStorage.setItem('userId', userData.id);
              localStorage.setItem('username', userData.username);
              localStorage.setItem('fullName', userData.full_name);
              localStorage.setItem('email', userData.email);
              localStorage.setItem('permissions', JSON.stringify(roleData.permissions || []));
              localStorage.setItem('screenAccess', JSON.stringify(roleData.screen_access || []));
              localStorage.setItem('isAdmin', userData.type === 'Admin' ? 'true' : 'false');
              localStorage.setItem('role', roleData.role_name || '');
            } else {
              console.warn('Unrecognized response format from verify endpoint:', data);
              
              const fallbackUserData = {
                id: localStorage.getItem('userId'),
                username: localStorage.getItem('username'),
                full_name: localStorage.getItem('fullName'),
                email: localStorage.getItem('email'),
                type: 'User',
                store_id: localStorage.getItem('storeId') || '', // Added store_id
           
              };
              
              const fallbackRoleData = {
                role_name: 'User',
                permissions: ['read'],
                screen_access: ['dashboard'],
                is_deleted: false
              };
              
              dispatch(setCredentials({
                userData: fallbackUserData,
                roleData: fallbackRoleData,
                accessToken: localStorage.getItem('token'),
              }));
            }
            
            if (data.message) {
              console.log('Token verification:', data.message);
            }
          }
          dispatch(setLoading(false));
        } catch (error) {
          console.error('Token verification failed:', error);
          
          const errorMessage = error?.error?.data?.message || 'Token verification failed';
          
          if (error?.error?.status === 401 || error?.error?.status === 403) {
            if (error?.error?.data?.error === 'Role inactive') {
              dispatch(setError('Your role is inactive. Please contact an administrator.'));
              setTimeout(() => {
                dispatch(logOut());
              }, 100);
            } else {
              dispatch(setError(errorMessage));
              dispatch(logOut());
            }
          } else {
            console.log('Using fallback authentication from localStorage');
            dispatch(setError(errorMessage));
            
            const permissions = JSON.parse(localStorage.getItem('permissions') || '["read"]');
            const screenAccess = JSON.parse(localStorage.getItem('screenAccess') || '["dashboard"]');
            const isAdmin = localStorage.getItem('isAdmin') === 'true';
            const role = localStorage.getItem('role') || 'User';
            
            if (localStorage.getItem('token')) {
              const fallbackUserData = {
                id: localStorage.getItem('userId'),
                username: localStorage.getItem('username'),
                full_name: localStorage.getItem('fullName'),
                email: localStorage.getItem('email'),
                type: isAdmin ? 'Admin' : 'User',
                store_id: localStorage.getItem('storeId') || '', // Added store_id
             
              };
              
              const fallbackRoleData = {
                role_name: role,
                permissions: permissions,
                screen_access: screenAccess,
                is_deleted: false
              };
              
              dispatch(updateUserData({
                userData: fallbackUserData,
                roleData: fallbackRoleData
              }));
            }
          }
          dispatch(setLoading(false));
        }
      },
    }),
    refreshToken: builder.mutation({
      query: (refreshToken) => ({
        url: '/auth/refresh-token',
        method: 'POST',
        body: { token: refreshToken },
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Token refreshed' : 'Failed to refresh token')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          const { data } = await queryFulfilled;
          if (data.status === 'success') {
            if (data.data.roleData && data.data.roleData.is_deleted) {
              throw {
                error: {
                  status: 403,
                  data: {
                    message: 'Your role is inactive. Please contact an administrator.',
                    error: 'Role inactive'
                  }
                }
              };
            }
          
            dispatch(setCredentials({
              accessToken: data.data.accessToken,
              userData: {
                ...data.data.userData,
                store_id: data.data.userData.store_id || '', // Ensure store_id
            
              },
              roleData: data.data.roleData
            }));
            
            // Update localStorage with store_id and store_name
            localStorage.setItem('storeId', data.data.userData.store_id || '');
        
            
            if (data.message) {
              console.log('Token refresh:', data.message);
            }
          }
          dispatch(setLoading(false));
        } catch (error) {
          console.error('Token refresh failed:', error);
          const errorMessage = error?.error?.data?.message || 'Failed to refresh token';
          
          if (error?.error?.status === 401 || error?.error?.status === 403) {
            if (error?.error?.status === 403 && error?.error?.data?.error === 'Role inactive') {
              dispatch(setError('Your role is inactive. Please contact an administrator.'));
              setTimeout(() => {
                dispatch(logOut());
              }, 100);
            } else {
              dispatch(setError(errorMessage));
              dispatch(logOut());
            }
          } else {
            dispatch(setError(errorMessage || 'Failed to refresh authentication. Please log in again.'));
          }
          dispatch(setLoading(false));
        }
      },
    }),
    getCurrentUser: builder.query({
      query: () => ({
        url: '/auth/me',
        method: 'GET',
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'User data retrieved' : 'Failed to retrieve user data')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(setLoading(true));
          const { data } = await queryFulfilled;
          if (data.status === 'success') {
            const employee = data.data;
            
            const userData = {
              id: employee.employee_id,
              email: employee.email,
              username: employee.username,
              full_name: employee.full_name,
              role_id: employee.role_id,
              type: employee.role?.role_name === 'Admin' ? 'Admin' : 'User',
              store_id: employee.store_id, // Added store_id
          
            };
            
            const isRoleInactive = (roleData) => {
              if (!roleData) return false;
              
              return roleData.is_deleted === true || 
                     roleData.is_deleted === 1 || 
                     roleData.is_deleted === '1' ||
                     roleData.deleted_at !== null && roleData.deleted_at !== undefined;
            };
            
            const roleData = employee.role ? {
              role_id: employee.role.role_id,
              role_name: employee.role.role_name,
              permissions: employee.role.permissions || [],
              screen_access: employee.role.screen_access || [],
              is_deleted: isRoleInactive(employee.role)
            } : null;
            
            if (roleData && roleData.is_deleted) {
              throw {
                error: {
                  status: 403,
                  data: {
                    message: 'Your role is inactive. Please contact an administrator.',
                    error: 'Role inactive'
                  }
                }
              };
            }
            
            dispatch(updateUserData({ userData, roleData }));
            
            // Update localStorage with store_id and store_name
            localStorage.setItem('storeId', userData.store_id || '');
       
            
            if (data.message) {
              console.log('Get current user:', data.message);
            }
          }
          dispatch(setLoading(false));
        } catch (error) {
          console.error('Failed to get current user:', error);
          const errorMessage = error?.error?.data?.message || 'Failed to retrieve user data';
          
          if (error?.error?.status === 401) {
            dispatch(setError(errorMessage));
            dispatch(logOut());
          } else if (error?.error?.status === 403) {
            if (error?.error?.data?.error === 'Role inactive') {
              dispatch(setError('Your role is inactive. Please contact an administrator.'));
              setTimeout(() => {
                dispatch(logOut());
              }, 100);
            } else {
              dispatch(logOut());
            }
          } else {
            dispatch(setError(errorMessage));
          }
          dispatch(setLoading(false));
        }
      },
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      transformResponse: (response) => {
        return {
          ...response,
          message: response.message || (response.status === 'success' ? 'Logged out successfully' : 'Logout failed')
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          dispatch(clearError());
          const { data } = await queryFulfilled;
          
          if (data.message) {
            console.log('Logout:', data.message);
          }
          
          // Clear store_id and store_name from localStorage on logout
          localStorage.removeItem('storeId');
     
          
          dispatch(logOut());
        } catch (error) {
          console.error("Logout API error:", error);
          const errorMessage = error?.error?.data?.message || 'Logout failed on server but cleared locally';
          
          console.log(errorMessage);
          
          // Clear store_id and store_name from localStorage on logout
          localStorage.removeItem('storeId');
   
          
          dispatch(logOut());
        }
      },
    }),
      getLoginStatus: builder.query({

      query: ({ search = '', fromDate = '', toDate = '', nameFilter = '' }) => ({

        url: '/auth/login-status',

        method: 'GET',

        params: {

          search,

          fromDate,

          toDate,

          nameFilter

        }

      }),

      transformResponse: (response) => {

        if (response.status === 'success') {

          return {

            data: response.data,

            count: response.count,

            totalPages: response.totalPages,

            currentPage: response.currentPage

          };

        }

        return {

          data: [],

          count: 0,

          totalPages: 1,

          currentPage: 1

        };

      },

      providesTags: ['LoginStatus']

    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useResetPasswordMutation,
  useForgotPasswordMutation,
  useLazyVerifyTokenQuery,
  useRefreshTokenMutation,
  useLazyGetCurrentUserQuery,
  useGetLoginStatusQuery,
  useLogoutMutation,
} = authApi;