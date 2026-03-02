import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from './api/authApi';
import { setupApi } from './api/setupApi';
import authReducer from './slices/authSlice';
import { creditLedgerApi } from './api/creditLedgerApi';
import { vendorApi } from './api/vendorApi';

export const store = configureStore({
  reducer: {
    // Add the generated reducer as a specific top-level slice
    [authApi.reducerPath]: authApi.reducer,
    [setupApi.reducerPath]: setupApi.reducer,
    [vendorApi.reducerPath]: vendorApi.reducer,
    [creditLedgerApi.reducerPath]: creditLedgerApi.reducer,
    auth: authReducer,
  },
  // Adding the api middleware enables caching, invalidation, polling,
  // and other useful features of RTK Query.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      setupApi.middleware,
      vendorApi.middleware,
      creditLedgerApi.middleware
    ),
});

// optional, but required for refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch); 