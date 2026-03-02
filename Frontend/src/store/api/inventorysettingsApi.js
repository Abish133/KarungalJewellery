import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// import subcategory from '../../../../Backend/jewelry_backend/models/subcategory';
 
export const inventorysettingsApi = createApi({
  reducerPath: 'inventorysettingsApi',
  baseQuery: fetchBaseQuery({
    // Updated baseUrl to match your API structure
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
  tagTypes: ['InventorySettings'],
  endpoints: (builder) => ({
   
    getInventoriesset: builder.query({
      query: () => {
        const storeId = localStorage.getItem('storeId');
        // Changed to fetch all settings and then filter by store in transformResponse
        return {
          url: `/inventorysettings`,
          method: 'GET',
        };
      },
      transformResponse: (response) => {
        const storeId = localStorage.getItem('storeId');
       
        // Check if response is an array (all records) or a paginated object
        if (Array.isArray(response)) {
          // Find the inventory setting for this store
          return response.find(item => item.store_id == storeId) || null;
        } else if (response && response.results) {
          // If paginated, find in results array
          return response.results.find(item => item.store_id == storeId) || null;
        }
       
        return null;
      },
      providesTags: ['InventorySettings'],
    }),
    getInventoryset: builder.query({
      query: (id) => `/inventorysettings/${id}`,
      providesTags: (result, error, id) => [{ type: 'InventorySettings', id }],
    }),
    addInventoryset: builder.mutation({
      query: (InventorySettings) => ({
        url: '/inventorysettings',
        method: 'POST',
        body: InventorySettings,
      }),
      invalidatesTags: ['InventorySettings'],
    }),
    updateInventoryset: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating inventory settings:', id, patch);
        return {
          url: `/inventorysettings/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['InventorySettings'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Inventory settings update successful:', data);
        } catch (error) {
          console.error('Inventory settings update failed:', error);
        }
      },
    }),
    deleteInventoryset: builder.mutation({
      query: (id) => ({
        url: `/inventorysettings/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['InventorySettings'],
    }),
  }),
});
 
export const {
  useGetInventoriessetQuery,
  useGetInventorysetQuery,
  useAddInventorysetMutation,
  useUpdateInventorysetMutation,
  useDeleteInventorysetMutation,
} = inventorysettingsApi;
 