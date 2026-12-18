import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import productsReducer from './slices/productsSlice';
import categoriesReducer from './slices/categoriesSlice';
import customersReducer from './slices/customersSlice';
import ordersReducer from './slices/ordersSlice';
import themeReducer from './slices/themeSlice';
import { authApi } from './api/authApi';
import { categoryApi } from './api/categoryApi';
import { subcategoryApi } from './api/subcategoryApi';
import { roleApi } from './api/roleApi';
import { employeeApi } from './api/employeeApi';
import { rateApi } from './api/rateApi';
import { productApi } from './api/productApi';
import { inventoryApi } from './api/inventoryApi';
import { customerApi } from './api/customerApi';
import { salesApi } from './api/salesApi';
import { estimateApi } from './api/estimateApi';
import { inventorysettingsApi } from './api/inventorysettingsApi';
import { vendorApi } from './api/vendorApi';
import { creditLedgerApi } from './api/creditLedgerApi';
import { customerCreditApi } from './api/customerCreditApi';
import { estimateCreditApi } from './api/estimateCreditApi';
import { setupApi } from './api/setupApi';
import { opsApi } from './api/opsApi';
// import { estimateApi } from './api/estimateApi';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    products: productsReducer,
    categories: categoriesReducer,
    customers: customersReducer,
    orders: ordersReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,
    [subcategoryApi.reducerPath]: subcategoryApi.reducer,
    [roleApi.reducerPath]: roleApi.reducer,
    [salesApi.reducerPath]: salesApi.reducer,
    [inventoryApi.reducerPath]: inventoryApi.reducer,
    [employeeApi.reducerPath]: employeeApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [rateApi.reducerPath]: rateApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [inventoryApi.reducerPath]: inventoryApi.reducer,
    [customerApi.reducerPath]: customerApi.reducer,
    [salesApi.reducerPath]: salesApi.reducer,
    // [estimateApi.reducerPath]: estimateApi.reducer,
   
    [inventorysettingsApi.reducerPath]: inventorysettingsApi.reducer,
    [vendorApi.reducerPath]: vendorApi.reducer,
 
    [creditLedgerApi.reducerPath]: creditLedgerApi.reducer,
    [customerCreditApi.reducerPath]: customerCreditApi.reducer,
    [estimateApi.reducerPath]:estimateApi.reducer,
    [estimateCreditApi.reducerPath]: estimateCreditApi.reducer,
    [setupApi.reducerPath]: setupApi.reducer,
    [opsApi.reducerPath]: opsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(opsApi.middleware)
      .concat(categoryApi.middleware)
      .concat(subcategoryApi.middleware)
      .concat(roleApi.middleware)
      .concat(salesApi.middleware)
      .concat(productApi.middleware)
      .concat(inventoryApi.middleware)
      .concat(employeeApi.middleware)
      .concat(rateApi.middleware)
      .concat(productApi.middleware)
      .concat(inventoryApi.middleware)
      .concat(customerApi.middleware)
      .concat(salesApi.middleware)
      .concat(inventorysettingsApi.middleware)
      .concat(vendorApi.middleware)
      .concat(creditLedgerApi.middleware)
      .concat(customerCreditApi.middleware)
   .concat(estimateApi.middleware)
   .concat(estimateCreditApi.middleware)
   .concat(setupApi.middleware)
}); 