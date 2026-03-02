// // import { useState, useEffect, useCallback, useRef } from 'react';
// // import { useDispatch, useSelector } from 'react-redux';
// // import { useNavigate } from 'react-router-dom';
// // import { logOut, selectAuthToken } from '../../store/slices/authSlice';
// // import { useRefreshTokenMutation } from '../../store/api/authApi';
// // import { toast } from 'react-hot-toast';

// // const DEBUG = true;
// // const log = (...args) => {
// //   if (DEBUG) {
// //     console.log('[SessionTimeout]', new Date().toISOString(), ...args);
// //   }
// // };

// // // Configuration constants
// // const WARNING_BEFORE_EXPIRY_MS = 5 * 60 * 1000; // Show warning exactly 5 minutes before expiry

// // // Create a global variable to track session status across page navigations
// // if (typeof window !== 'undefined' && !window.sessionStatus) {
// //   window.sessionStatus = {
// //     extendedAt: 0,
// //     isJustExtended: false
// //   };
// // }

// // const SessionTimeout = () => {
// //   const token = useSelector(selectAuthToken);
// //   const dispatch = useDispatch();
// //   const navigate = useNavigate();
// //   const [refreshToken] = useRefreshTokenMutation();

// //   const [showWarning, setShowWarning] = useState(false);
// //   const timeoutsRef = useRef({
// //     warning: null,
// //     logout: null
// //   });

// //   // Function to decode JWT and extract expiry time
// //   const getTokenExpiryTime = useCallback((token) => {
// //     if (!token) return null;

// //     try {
// //       const tokenParts = token.split('.');
// //       if (tokenParts.length !== 3) return null;

// //       const payload = JSON.parse(atob(tokenParts[1]));
// //       if (!payload.exp) return null;

// //       const expiryTime = payload.exp * 1000; // Convert to milliseconds
// //       const issuedAt = payload.iat ? payload.iat * 1000 : Date.now();
// //       const durationMinutes = (expiryTime - issuedAt) / (60 * 1000);
      
// //       log(`Token expiry time: ${new Date(expiryTime).toISOString()}`);
// //       log(`Token duration: ${durationMinutes.toFixed(1)} minutes`);
      
// //       return expiryTime;
// //     } catch (error) {
// //       console.error('Error decoding token:', error);
// //       return null;
// //     }
// //   }, []);

// //   // Clear all existing timeouts
// //   const clearTimeouts = useCallback(() => {
// //     if (timeoutsRef.current.warning) {
// //       log('Clearing existing warning timeout');
// //       clearTimeout(timeoutsRef.current.warning);
// //       timeoutsRef.current.warning = null;
// //     }
    
// //     if (timeoutsRef.current.logout) {
// //       log('Clearing existing logout timeout');
// //       clearTimeout(timeoutsRef.current.logout);
// //       timeoutsRef.current.logout = null;
// //     }
// //   }, []);

// //   // Schedule session warning and logout
// //   const scheduleSessionTimeouts = useCallback(() => {
// //     if (!token) return;
    
// //     // Clear any existing timeouts first
// //     clearTimeouts();
    
// //     const expiryTime = getTokenExpiryTime(token);
// //     if (!expiryTime) {
// //       log('No valid expiry time found in token');
// //       return;
// //     }
    
// //     const currentTime = Date.now();
// //     const timeUntilExpiry = Math.max(0, expiryTime - currentTime);
    
// //     // If token is already expired, log out immediately
// //     if (timeUntilExpiry <= 0) {
// //       log('Token already expired, logging out immediately');
// //       dispatch(logOut());
// //       navigate('/login');
// //       toast.error('Your session has expired. Please log in again.');
// //       return;
// //     }
    
// //     // Calculate time until showing warning (exactly 5 minutes before expiry)
// //     const timeUntilWarning = timeUntilExpiry - WARNING_BEFORE_EXPIRY_MS;
    
// //     log(`Time until expiry: ${(timeUntilExpiry / 60000).toFixed(1)} minutes`);
// //     log(`Time until warning: ${(timeUntilWarning / 60000).toFixed(1)} minutes`);
    
// //     // Check if session was recently extended (within the last 10 seconds)
// //     const sessionJustExtended = window.sessionStatus.isJustExtended || 
// //                                (window.sessionStatus.extendedAt > 0 && 
// //                                 currentTime - window.sessionStatus.extendedAt < 10000);
    
// //     // If we're already within the 5-minute warning period
// //     if (timeUntilWarning <= 0) {
// //       if (sessionJustExtended) {
// //         log('Within warning period but session was just extended, skipping warning');
// //         // Don't show warning if session was just extended
// //       } else {
// //         log('Already within warning period, showing warning immediately');
// //         setShowWarning(true);
// //         toast.error('Your session will expire soon. Please save your work or extend your session.', 
// //                   { duration: 10000 });
// //       }
// //     } else {
// //       // Schedule warning for exactly 5 minutes before expiry
// //       log(`Setting warning to appear in ${(timeUntilWarning / 60000).toFixed(1)} minutes (exactly 5 minutes before expiry)`);
// //       timeoutsRef.current.warning = setTimeout(() => {
// //         log('Warning timeout fired - exactly 5 minutes before expiry');
// //         // Check if session was extended since this timeout was scheduled
// //         if (!window.sessionStatus.isJustExtended) {
// //           setShowWarning(true);
// //           toast.error('Your session will expire in 5 minutes. Please save your work or extend your session.', 
// //                     { duration: 10000 });
// //         } else {
// //           log('Warning timeout fired but session was just extended, skipping warning');
// //         }
// //       }, timeUntilWarning);
// //     }
    
// //     // Schedule logout for exactly when token expires
// //     log(`Setting logout to occur in ${(timeUntilExpiry / 60000).toFixed(1)} minutes (at token expiry)`);
// //     timeoutsRef.current.logout = setTimeout(() => {
// //       log('Logout timeout fired - token has expired');
// //       dispatch(logOut());
// //       navigate('/login');
// //       toast.error('Your session has expired. Please log in again.');
// //     }, timeUntilExpiry);
// //   }, [token, getTokenExpiryTime, clearTimeouts, dispatch, navigate]);

// //   // Extend the current session using refresh token
// //   const extendSession = async () => {
// //     log('extendSession called');
// //     try {
// //       setShowWarning(false);
      
// //       // Update global session status to indicate we just extended
// //       window.sessionStatus.isJustExtended = true;
// //       window.sessionStatus.extendedAt = Date.now();
      
// //       // Reset the "just extended" flag after a reasonable time
// //       setTimeout(() => {
// //         log('Resetting session extended status');
// //         window.sessionStatus.isJustExtended = false;
// //       }, 60000); // Keep the extended status for 1 minute
      
// //       const refreshTokenValue = localStorage.getItem('refreshToken');
// //       if (!refreshTokenValue) {
// //         log('No refresh token available');
// //         throw new Error('No refresh token available');
// //       }
      
// //       log('Calling refresh token API');
// //       const result = await refreshToken(refreshTokenValue).unwrap();
// //       log('Session successfully extended');
// //       toast.success('Your session has been extended');
      
// //       // Store the new expiry time in localStorage
// //       const newToken = localStorage.getItem('token');
// //       if (newToken) {
// //         const newExpiryTime = getTokenExpiryTime(newToken);
// //         if (newExpiryTime) {
// //           localStorage.setItem('sessionExpiryTime', newExpiryTime.toString());
// //         }
// //       }
      
// //       // Reschedule timeouts with the new token
// //       scheduleSessionTimeouts();
// //       return result;
// //     } catch (error) {
// //       log('Failed to extend session:', error);
// //       window.sessionStatus.isJustExtended = false;
// //       setShowWarning(true);
// //       toast.error('Could not extend your session. Please save your work and log in again.');
// //       return null;
// //     }
// //   };

// //   // Effect to handle token changes and component unmounting
// //   useEffect(() => {
// //     log(`Session timeout effect triggered with token: ${token ? 'exists' : 'none'}`);
    
// //     if (token) {
// //       // Check if session was previously extended and we're still within the valid period
// //       const storedExpiryTime = localStorage.getItem('sessionExpiryTime');
// //       const currentTime = Date.now();
      
// //       if (storedExpiryTime && 
// //           parseInt(storedExpiryTime) > currentTime && 
// //           parseInt(storedExpiryTime) - currentTime > WARNING_BEFORE_EXPIRY_MS) {
// //         // We have a valid, non-expiring-soon session
// //         log('Session is still valid and not close to expiry');
// //         // Keep the extended status if we're still within the extended period
// //         if (window.sessionStatus.extendedAt > 0 && 
// //             currentTime - window.sessionStatus.extendedAt < 60000) {
// //           log('Recent extension still active, keeping extended status');
// //         } else {
// //           window.sessionStatus.isJustExtended = false;
// //         }
// //       }
      
// //       scheduleSessionTimeouts();
// //     } else {
// //       log('No token, hiding warning');
// //       setShowWarning(false);
// //       clearTimeouts();
// //     }
    
// //     // Cleanup on unmount
// //     return () => {
// //       log('Cleanup function called');
// //       clearTimeouts();
// //     };
// //   }, [token, scheduleSessionTimeouts, clearTimeouts]);

// //   // Don't render anything if no token or no warning to show
// //   if (!token || !showWarning) {
// //     return null;
// //   }

// //   // Session timeout warning modal
// //   return (
// //     <div className="fixed inset-x-0 bottom-0 px-4 pb-4 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-0 z-50">
// //       <div className="fixed inset-0 transition-opacity">
// //         <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
// //       </div>

// //       <div className="bg-white rounded-lg px-4 pt-5 pb-4 overflow-hidden shadow-xl transform transition-all sm:max-w-lg sm:w-full sm:p-6">
// //         <div>
// //           <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
// //             <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
// //               <path
// //                 strokeLinecap="round"
// //                 strokeLinejoin="round"
// //                 strokeWidth="2"
// //                 d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
// //               />
// //             </svg>
// //           </div>
// //           <div className="mt-3 text-center sm:mt-5">
// //             <h3 className="text-lg leading-6 font-medium text-gray-900">
// //               Session Expiring Soon
// //             </h3>
// //             <div className="mt-2">
// //               <p className="text-sm leading-5 text-gray-500">
// //                 Your session will expire in 5 minutes. Please save any unsaved work to avoid data loss.
// //               </p>
// //             </div>
// //           </div>
// //         </div>
// //         <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
// //           <span className="flex w-full rounded-md shadow-sm sm:col-start-2">
// //             <button
// //               onClick={extendSession}
// //               type="button"
// //               className="inline-flex justify-center w-full rounded-md border border-transparent px-4 py-2 bg-gold text-base leading-6 font-medium text-white shadow-sm hover:bg-gold-dark focus:outline-none focus:shadow-outline-gold transition ease-in-out duration-150 sm:text-sm sm:leading-5"
// //             >
// //               Extend Session
// //             </button>
// //           </span>
// //           <span className="mt-3 flex w-full rounded-md shadow-sm sm:mt-0 sm:col-start-1">
// //             <button
// //               onClick={() => {
// //                 setShowWarning(false);
// //                 dispatch(logOut());
// //                 navigate('/login');
// //               }}
// //               type="button"
// //               className="inline-flex justify-center w-full rounded-md border border-gray-300 px-4 py-2 bg-white text-base leading-6 font-medium text-gray-700 shadow-sm hover:text-gray-500 focus:outline-none focus:border-blue-300 focus:shadow-outline-blue transition ease-in-out duration-150 sm:text-sm sm:leading-5"
// //             >
// //               Log out now
// //             </button>
// //           </span>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default SessionTimeout;














// import { useState, useEffect, useCallback, useRef } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import { logOut, selectAuthToken } from '../../store/slices/authSlice';
// import { useRefreshTokenMutation } from '../../store/api/authApi';
// import { toast } from 'react-hot-toast';

// const DEBUG = true;
// const log = (...args) => {
//   if (DEBUG) {
//     console.log('[SessionTimeout]', new Date().toISOString(), ...args);
//   }
// };

// // Configuration constants
// const WARNING_BEFORE_EXPIRY_MS = 5 * 60 * 1000; // Show warning exactly 5 minutes before expiry
// const QUIET_PERIOD_AFTER_EXTENSION_MS = 5 * 60 * 1000; // 5-minute quiet period after extension

// // Create a global variable to track session status across page navigations
// if (typeof window !== 'undefined' && !window.sessionStatus) {
//   window.sessionStatus = {
//     extendedAt: 0,
//     isJustExtended: false,
//     quietUntil: 0 // New property to track when the quiet period ends
//   };
// }

// const SessionTimeout = () => {
//   const token = useSelector(selectAuthToken);
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const [refreshToken] = useRefreshTokenMutation();

//   const [showWarning, setShowWarning] = useState(false);
//   const timeoutsRef = useRef({
//     warning: null,
//     logout: null
//   });

//   // Function to decode JWT and extract expiry time
//   const getTokenExpiryTime = useCallback((token) => {
//     if (!token) return null;

//     try {
//       const tokenParts = token.split('.');
//       if (tokenParts.length !== 3) return null;

//       const payload = JSON.parse(atob(tokenParts[1]));
//       if (!payload.exp) return null;

//       const expiryTime = payload.exp * 1000; // Convert to milliseconds
//       const issuedAt = payload.iat ? payload.iat * 1000 : Date.now();
//       const durationMinutes = (expiryTime - issuedAt) / (60 * 1000);
      
//       log(`Token expiry time: ${new Date(expiryTime).toISOString()}`);
//       log(`Token duration: ${durationMinutes.toFixed(1)} minutes`);
      
//       return expiryTime;
//     } catch (error) {
//       console.error('Error decoding token:', error);
//       return null;
//     }
//   }, []);

//   // Clear all existing timeouts
//   const clearTimeouts = useCallback(() => {
//     if (timeoutsRef.current.warning) {
//       log('Clearing existing warning timeout');
//       clearTimeout(timeoutsRef.current.warning);
//       timeoutsRef.current.warning = null;
//     }
    
//     if (timeoutsRef.current.logout) {
//       log('Clearing existing logout timeout');
//       clearTimeout(timeoutsRef.current.logout);
//       timeoutsRef.current.logout = null;
//     }
//   }, []);

//   // Check if we're currently in a quiet period after extension
//   const isInQuietPeriod = useCallback(() => {
//     const currentTime = Date.now();
//     const inQuietPeriod = window.sessionStatus.quietUntil > currentTime;
    
//     if (inQuietPeriod) {
//       log(`In quiet period until ${new Date(window.sessionStatus.quietUntil).toISOString()}`);
//       log(`${((window.sessionStatus.quietUntil - currentTime) / 60000).toFixed(1)} minutes remaining in quiet period`);
//     }
    
//     return inQuietPeriod;
//   }, []);

//   // Schedule session warning and logout
//   const scheduleSessionTimeouts = useCallback(() => {
//     if (!token) return;
    
//     // Clear any existing timeouts first
//     clearTimeouts();
    
//     const expiryTime = getTokenExpiryTime(token);
//     if (!expiryTime) {
//       log('No valid expiry time found in token');
//       return;
//     }
    
//     const currentTime = Date.now();
//     const timeUntilExpiry = Math.max(0, expiryTime - currentTime);
    
//     // If token is already expired, log out immediately
//     if (timeUntilExpiry <= 0) {
//       log('Token already expired, logging out immediately');
//       dispatch(logOut());
//       navigate('/login');
//       toast.error('Your session has expired. Please log in again.');
//       return;
//     }
    
//     // Calculate time until showing warning (exactly 5 minutes before expiry)
//     const timeUntilWarning = timeUntilExpiry - WARNING_BEFORE_EXPIRY_MS;
    
//     log(`Time until expiry: ${(timeUntilExpiry / 60000).toFixed(1)} minutes`);
//     log(`Time until warning: ${(timeUntilWarning / 60000).toFixed(1)} minutes`);
    
//     // Check if we're in a quiet period (don't show warnings during quiet period)
//     const quietPeriodActive = isInQuietPeriod();
    
//     // If we're already within the 5-minute warning period
//     if (timeUntilWarning <= 0) {
//       if (quietPeriodActive) {
//         log('Within warning period but in quiet period after extension, skipping warning');
//         setShowWarning(false);
//       } else {
//         log('Already within warning period, showing warning immediately');
//         setShowWarning(true);
//         toast.error('Your session will expire soon. Please save your work or extend your session.', 
//                   { duration: 10000 });
//       }
//     } else {
//       // Schedule warning for exactly 5 minutes before expiry
//       log(`Setting warning to appear in ${(timeUntilWarning / 60000).toFixed(1)} minutes (exactly 5 minutes before expiry)`);
//       timeoutsRef.current.warning = setTimeout(() => {
//         log('Warning timeout fired - exactly 5 minutes before expiry');
//         // Check if we're in a quiet period when the timeout fires
//         if (!isInQuietPeriod()) {
//           setShowWarning(true);
//           toast.error('Your session will expire in 5 minutes. Please save your work or extend your session.', 
//                     { duration: 10000 });
//         } else {
//           log('Warning timeout fired but in quiet period, skipping warning');
//         }
//       }, timeUntilWarning);
//     }
    
//     // Schedule logout for exactly when token expires
//     log(`Setting logout to occur in ${(timeUntilExpiry / 60000).toFixed(1)} minutes (at token expiry)`);
//     timeoutsRef.current.logout = setTimeout(() => {
//       log('Logout timeout fired - token has expired');
//       dispatch(logOut());
//       navigate('/login');
//       toast.error('Your session has expired. Please log in again.');
//     }, timeUntilExpiry);
//   }, [token, getTokenExpiryTime, clearTimeouts, dispatch, navigate, isInQuietPeriod]);

//   // Extend the current session using refresh token
//   const extendSession = async () => {
//     log('extendSession called');
//     try {
//       setShowWarning(false);
      
//       // Update global session status
//       const currentTime = Date.now();
//       window.sessionStatus.isJustExtended = true;
//       window.sessionStatus.extendedAt = currentTime;
      
//       // Set quiet period for 5 minutes after extension
//       window.sessionStatus.quietUntil = currentTime + QUIET_PERIOD_AFTER_EXTENSION_MS;
//       log(`Quiet period set until: ${new Date(window.sessionStatus.quietUntil).toISOString()}`);
      
//       // Reset the "just extended" flag after the quiet period
//       setTimeout(() => {
//         log('Resetting session extended status');
//         window.sessionStatus.isJustExtended = false;
//       }, QUIET_PERIOD_AFTER_EXTENSION_MS);
      
//       const refreshTokenValue = localStorage.getItem('refreshToken');
//       if (!refreshTokenValue) {
//         log('No refresh token available');
//         throw new Error('No refresh token available');
//       }
      
//       log('Calling refresh token API');
//       const result = await refreshToken(refreshTokenValue).unwrap();
//       log('Session successfully extended');
//       toast.success('Your session has been extended');
      
//       // Store the new expiry time in localStorage
//       const newToken = localStorage.getItem('token');
//       if (newToken) {
//         const newExpiryTime = getTokenExpiryTime(newToken);
//         if (newExpiryTime) {
//           localStorage.setItem('sessionExpiryTime', newExpiryTime.toString());
//         }
//       }
      
//       // Reschedule timeouts with the new token
//       scheduleSessionTimeouts();
//       return result;
//     } catch (error) {
//       log('Failed to extend session:', error);
//       window.sessionStatus.isJustExtended = false;
//       window.sessionStatus.quietUntil = 0; // Clear quiet period on failure
//       setShowWarning(true);
//       toast.error('Could not extend your session. Please save your work and log in again.');
//       return null;
//     }
//   };

//   // Effect to handle token changes and component unmounting
//   useEffect(() => {
//     log(`Session timeout effect triggered with token: ${token ? 'exists' : 'none'}`);
    
//     if (token) {
//       // Check if we're in a quiet period due to recent extension
//       if (isInQuietPeriod()) {
//         log('Currently in quiet period after extension, will not show warnings');
//         setShowWarning(false);
//       }
      
//       scheduleSessionTimeouts();
//     } else {
//       log('No token, hiding warning');
//       setShowWarning(false);
//       clearTimeouts();
//     }
    
//     // Cleanup on unmount
//     return () => {
//       log('Cleanup function called');
//       clearTimeouts();
//     };
//   }, [token, scheduleSessionTimeouts, clearTimeouts, isInQuietPeriod]);

//   // Don't render anything if no token or no warning to show
//   if (!token || !showWarning) {
//     return null;
//   }

//   // Session timeout warning modal
//   return (
//     <div className="fixed inset-x-0 bottom-0 px-4 pb-4 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-0 z-50">
//       <div className="fixed inset-0 transition-opacity">
//         <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
//       </div>

//       <div className="bg-white rounded-lg px-4 pt-5 pb-4 overflow-hidden shadow-xl transform transition-all sm:max-w-lg sm:w-full sm:p-6">
//         <div>
//           <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
//             <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
//               />
//             </svg>
//           </div>
//           <div className="mt-3 text-center sm:mt-5">
//             <h3 className="text-lg leading-6 font-medium text-gray-900">
//               Session Expiring Soon
//             </h3>
//             <div className="mt-2">
//               <p className="text-sm leading-5 text-gray-500">
//                 Your session will expire in 5 minutes. Please save any unsaved work to avoid data loss.
//               </p>
//             </div>
//           </div>
//         </div>
//         <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
//           <span className="flex w-full rounded-md shadow-sm sm:col-start-2">
//             <button
//               onClick={extendSession}
//               type="button"
//               className="inline-flex justify-center w-full rounded-md border border-transparent px-4 py-2 bg-gold text-base leading-6 font-medium text-white shadow-sm hover:bg-gold-dark focus:outline-none focus:shadow-outline-gold transition ease-in-out duration-150 sm:text-sm sm:leading-5"
//             >
//               Extend Session
//             </button>
//           </span>
//           <span className="mt-3 flex w-full rounded-md shadow-sm sm:mt-0 sm:col-start-1">
//             <button
//               onClick={() => {
//                 setShowWarning(false);
//                 dispatch(logOut());
//                 navigate('/login');
//               }}
//               type="button"
//               className="inline-flex justify-center w-full rounded-md border border-gray-300 px-4 py-2 bg-white text-base leading-6 font-medium text-gray-700 shadow-sm hover:text-gray-500 focus:outline-none focus:border-blue-300 focus:shadow-outline-blue transition ease-in-out duration-150 sm:text-sm sm:leading-5"
//             >
//               Log out now
//             </button>
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SessionTimeout;








import { useState, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logOut, selectAuthToken } from '../../store/slices/authSlice';
import { useRefreshTokenMutation } from '../../store/api/authApi';
import { toast } from 'react-hot-toast';

const DEBUG = true;
const log = (...args) => {
  if (DEBUG) {
    console.log('[SessionTimeout]', new Date().toISOString(), ...args);
  }
};

// Configuration constants
const WARNING_BEFORE_EXPIRY_MS = 5 * 60 * 1000; // Show warning exactly 5 minutes before expiry
const QUIET_PERIOD_AFTER_EXTENSION_MS = 5 * 60 * 1000; // 5-minute quiet period after extension

// Create a global variable to track session status across page navigations
if (typeof window !== 'undefined' && !window.sessionStatus) {
  // Try to restore from sessionStorage first (in case of page refresh/navigation)
  const storedQuietUntil = sessionStorage.getItem('sessionQuietUntil');
  const storedExtendedAt = sessionStorage.getItem('sessionExtendedAt');
  const storedSessionId = sessionStorage.getItem('sessionId');
  
  window.sessionStatus = {
    extendedAt: storedExtendedAt ? parseInt(storedExtendedAt) : 0,
    isJustExtended: false,
    quietUntil: storedQuietUntil ? parseInt(storedQuietUntil) : 0, // New property to track when the quiet period ends
    sessionId: storedSessionId || Date.now().toString() // Unique identifier for the current session
  };

  log('Initialized session status', window.sessionStatus);
}

// Function to reset session status for a new session
const resetSessionStatus = () => {
  if (typeof window !== 'undefined' && window.sessionStatus) {
    const newSessionId = Date.now().toString();
    
    window.sessionStatus.extendedAt = 0;
    window.sessionStatus.isJustExtended = false;
    window.sessionStatus.quietUntil = 0;
    window.sessionStatus.sessionId = newSessionId;
    
    // Clear and reset session storage
    sessionStorage.removeItem('sessionQuietUntil');
    sessionStorage.removeItem('sessionExtendedAt');
    sessionStorage.setItem('sessionId', newSessionId);
    
    log('Session status reset for new session');
  }
};

const SessionTimeout = () => {
  const token = useSelector(selectAuthToken);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [refreshToken] = useRefreshTokenMutation();
  const sessionIdRef = useRef(null);

  const [showWarning, setShowWarning] = useState(false);
  const timeoutsRef = useRef({
    warning: null,
    logout: null
  });

  // Function to decode JWT and extract expiry time
  const getTokenExpiryTime = useCallback((token) => {
    if (!token) return null;

    try {
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) return null;

      const payload = JSON.parse(atob(tokenParts[1]));
      if (!payload.exp) return null;

      const expiryTime = payload.exp * 1000; // Convert to milliseconds
      const issuedAt = payload.iat ? payload.iat * 1000 : Date.now();
      const durationMinutes = (expiryTime - issuedAt) / (60 * 1000);
      
      log(`Token expiry time: ${new Date(expiryTime).toISOString()}`);
      log(`Token duration: ${durationMinutes.toFixed(1)} minutes`);
      
      return expiryTime;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }, []);

  // Clear all existing timeouts
  const clearTimeouts = useCallback(() => {
    if (timeoutsRef.current.warning) {
      log('Clearing existing warning timeout');
      clearTimeout(timeoutsRef.current.warning);
      timeoutsRef.current.warning = null;
    }
    
    if (timeoutsRef.current.logout) {
      log('Clearing existing logout timeout');
      clearTimeout(timeoutsRef.current.logout);
      timeoutsRef.current.logout = null;
    }
  }, []);

  // Check if we're currently in a quiet period after extension
  const isInQuietPeriod = useCallback(() => {
    const currentTime = Date.now();
    const inQuietPeriod = window.sessionStatus.quietUntil > currentTime;
    
    if (inQuietPeriod) {
      log(`In quiet period until ${new Date(window.sessionStatus.quietUntil).toISOString()}`);
      log(`${((window.sessionStatus.quietUntil - currentTime) / 60000).toFixed(1)} minutes remaining in quiet period`);
    }
    
    return inQuietPeriod;
  }, []);

  // Schedule session warning and logout
  const scheduleSessionTimeouts = useCallback(() => {
    if (!token) return;
    
    // Clear any existing timeouts first
    clearTimeouts();
    
    const expiryTime = getTokenExpiryTime(token);
    if (!expiryTime) {
      log('No valid expiry time found in token');
      return;
    }
    
    const currentTime = Date.now();
    const timeUntilExpiry = Math.max(0, expiryTime - currentTime);
    
    // If token is already expired, log out immediately
    if (timeUntilExpiry <= 0) {
      log('Token already expired, logging out immediately');
      dispatch(logOut());
      navigate('/login');
      toast.error('Your session has expired. Please log in again.');
      return;
    }
    
    // Calculate time until showing warning (exactly 5 minutes before expiry)
    const timeUntilWarning = timeUntilExpiry - WARNING_BEFORE_EXPIRY_MS;
    
    log(`Time until expiry: ${(timeUntilExpiry / 60000).toFixed(1)} minutes`);
    log(`Time until warning: ${(timeUntilWarning / 60000).toFixed(1)} minutes`);
    
    // Check if we're in a quiet period (don't show warnings during quiet period)
    const quietPeriodActive = isInQuietPeriod();
    
    // If we're already within the 5-minute warning period
    if (timeUntilWarning <= 0) {
      if (quietPeriodActive) {
        log('Within warning period but in quiet period after extension, skipping warning');
        setShowWarning(false);
      } else {
        log('Already within warning period, showing warning immediately');
        setShowWarning(true);
        toast.error('Your session will expire soon. Please save your work or extend your session.', 
                  { duration: 10000 });
      }
    } else {
      // Schedule warning for exactly 5 minutes before expiry
      log(`Setting warning to appear in ${(timeUntilWarning / 60000).toFixed(1)} minutes (exactly 5 minutes before expiry)`);
      timeoutsRef.current.warning = setTimeout(() => {
        log('Warning timeout fired - exactly 5 minutes before expiry');
        // Check if we're in a quiet period when the timeout fires
        if (!isInQuietPeriod()) {
          setShowWarning(true);
          toast.error('Your session will expire in 5 minutes. Please save your work or extend your session.', 
                    { duration: 10000 });
        } else {
          log('Warning timeout fired but in quiet period, skipping warning');
        }
      }, timeUntilWarning);
    }
    
    // Schedule logout for exactly when token expires
    log(`Setting logout to occur in ${(timeUntilExpiry / 60000).toFixed(1)} minutes (at token expiry)`);
    timeoutsRef.current.logout = setTimeout(() => {
      log('Logout timeout fired - token has expired');
      dispatch(logOut());
      navigate('/login');
      toast.error('Your session has expired. Please log in again.');
    }, timeUntilExpiry);
  }, [token, getTokenExpiryTime, clearTimeouts, dispatch, navigate, isInQuietPeriod]);

  // Extend the current session using refresh token
  const extendSession = async () => {
    log('extendSession called');
    try {
      setShowWarning(false);
      
      // Update global session status
      const currentTime = Date.now();
      window.sessionStatus.isJustExtended = true;
      window.sessionStatus.extendedAt = currentTime;
      
      // Set quiet period for 5 minutes after extension
      window.sessionStatus.quietUntil = currentTime + QUIET_PERIOD_AFTER_EXTENSION_MS;
      
      // Store values in sessionStorage as backup
      sessionStorage.setItem('sessionQuietUntil', window.sessionStatus.quietUntil.toString());
      sessionStorage.setItem('sessionExtendedAt', window.sessionStatus.extendedAt.toString());
      sessionStorage.setItem('sessionId', window.sessionStatus.sessionId);
      
      log(`Quiet period set until: ${new Date(window.sessionStatus.quietUntil).toISOString()}`);
      
      // Reset the "just extended" flag after the quiet period
      setTimeout(() => {
        log('Resetting session extended status');
        window.sessionStatus.isJustExtended = false;
      }, QUIET_PERIOD_AFTER_EXTENSION_MS);
      
      const refreshTokenValue = localStorage.getItem('refreshToken');
      if (!refreshTokenValue) {
        log('No refresh token available');
        throw new Error('No refresh token available');
      }
      
      log('Calling refresh token API');
      const result = await refreshToken(refreshTokenValue).unwrap();
      log('Session successfully extended');
      toast.success('Your session has been extended');
      
      // Store the new expiry time in localStorage
      const newToken = localStorage.getItem('token');
      if (newToken) {
        const newExpiryTime = getTokenExpiryTime(newToken);
        if (newExpiryTime) {
          localStorage.setItem('sessionExpiryTime', newExpiryTime.toString());
        }
      }
      
      // Reschedule timeouts with the new token
      scheduleSessionTimeouts();
      return result;
    } catch (error) {
      log('Failed to extend session:', error);
      window.sessionStatus.isJustExtended = false;
      window.sessionStatus.quietUntil = 0; // Clear quiet period on failure
      setShowWarning(true);
      toast.error('Could not extend your session. Please save your work and log in again.');
      return null;
    }
  };

  // Effect to handle token changes and component unmounting
  useEffect(() => {
    log(`Session timeout effect triggered with token: ${token ? 'exists' : 'none'}`);
    
    if (token) {
      // Check if this is a new token (new session)
      const currentTokenHash = btoa(token.slice(0, 20)); // Simple hash using first part of token
      const previousTokenHash = sessionStorage.getItem('lastTokenHash');
      
      // If either this is component's first mount or we have a different token than before
      if (!sessionIdRef.current || currentTokenHash !== previousTokenHash) {
        log('New session detected, resetting quiet period');
        resetSessionStatus();
        sessionStorage.setItem('lastTokenHash', currentTokenHash);
        sessionIdRef.current = window.sessionStatus.sessionId;
      }
      // If session ID doesn't match (e.g., after page navigation)
      else if (sessionIdRef.current !== window.sessionStatus.sessionId) {
        log('Session ID mismatch - possible page reload/navigation but same token');
        sessionIdRef.current = window.sessionStatus.sessionId;
      }
      
      // Check if we're in a quiet period due to recent extension
      if (isInQuietPeriod()) {
        log('Currently in quiet period after extension, will not show warnings');
        setShowWarning(false);
      }
      
      scheduleSessionTimeouts();
    } else {
      log('No token, hiding warning');
      setShowWarning(false);
      clearTimeouts();
      // Clear session tracking on logout
      sessionStorage.removeItem('lastTokenHash');
      sessionIdRef.current = null;
    }
    
    // Cleanup on unmount
    return () => {
      log('Cleanup function called');
      clearTimeouts();
    };
  }, [token, scheduleSessionTimeouts, clearTimeouts, isInQuietPeriod]);

  // Don't render anything if no token or no warning to show
  if (!token || !showWarning) {
    return null;
  }

  // Session timeout warning modal
  return (
    <div className="fixed inset-x-0 bottom-0 px-4 pb-4 sm:inset-0 sm:flex sm:items-center sm:justify-center sm:p-0 z-50">
      <div className="fixed inset-0 transition-opacity">
        <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
      </div>

      <div className="bg-white rounded-lg px-4 pt-5 pb-4 overflow-hidden shadow-xl transform transition-all sm:max-w-lg sm:w-full sm:p-6">
        <div>
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="mt-3 text-center sm:mt-5">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Session Expiring Soon
            </h3>
            <div className="mt-2">
              <p className="text-sm leading-5 text-gray-500">
                Your session will expire in 5 minutes. Please save any unsaved work to avoid data loss.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
          <span className="flex w-full rounded-md shadow-sm sm:col-start-2">
            <button
              onClick={extendSession}
              type="button"
              className="inline-flex justify-center w-full rounded-md border border-transparent px-4 py-2 bg-gold text-base leading-6 font-medium text-white shadow-sm hover:bg-gold-dark focus:outline-none focus:shadow-outline-gold transition ease-in-out duration-150 sm:text-sm sm:leading-5"
            >
              Extend Session
            </button>
          </span>
          <span className="mt-3 flex w-full rounded-md shadow-sm sm:mt-0 sm:col-start-1">
            <button
              onClick={() => {
                setShowWarning(false);
                dispatch(logOut());
                navigate('/login');
              }}
              type="button"
              className="inline-flex justify-center w-full rounded-md border border-gray-300 px-4 py-2 bg-white text-base leading-6 font-medium text-gray-700 shadow-sm hover:text-gray-500 focus:outline-none focus:border-blue-300 focus:shadow-outline-blue transition ease-in-out duration-150 sm:text-sm sm:leading-5"
            >
              Log out now
            </button>
          </span>
        </div>
      </div>
    </div>
  );
};

export default SessionTimeout;