import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Define our base API
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get the token from auth state
      const token = getState().auth.token;
      
      // If we have a token set in state, let's add it to the header
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      
      return headers;
    },
  }),
  tagTypes: ['Categories', 'Subcategories', 'Rates', 'Employees', 'Roles','Products','Inventories','InventorySettings'],

  endpoints: () => ({}),
}); 

