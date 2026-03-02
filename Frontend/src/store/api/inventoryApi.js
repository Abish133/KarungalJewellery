// import { apiSlice } from './apiSlice';

// export const subcategoryApi = apiSlice.injectEndpoints({
//   endpoints: (builder) => ({
//     getSubcategories: builder.query({
//       query: () => '/subcategories',
//       providesTags: ['Subcategories'],
//     }),
//     getSubcategory: builder.query({
//       query: (id) => `/subcategories/${id}`,
//       providesTags: (result, error, id) => [{ type: 'Subcategories', id }],
//     }),
//     addSubcategory: builder.mutation({
//       query: (subcategory) => ({
//         url: '/subcategories',
//         method: 'POST',
//         body: subcategory,
//       }),
//       invalidatesTags: ['Subcategories'],
//     }),
//     updateSubcategory: builder.mutation({
//       query: ({ id, ...subcategory }) => ({
//         url: `/subcategories/${id}`,
//         method: 'PUT',
//         body: subcategory,
//       }),
//       invalidatesTags: (result, error, { id }) => [
//         { type: 'Subcategories', id },
//         'Subcategories',
//       ],
//     }),
//     deleteSubcategory: builder.mutation({
//       query: (id) => ({
//         url: `/subcategories/${id}`,
//         method: 'DELETE',
//       }),
//       invalidatesTags: ['Subcategories'],
//     }),
//   }),
// });

// export const {
//   useGetSubcategoriesQuery,
//   useGetSubcategoryQuery,
//   useAddSubcategoryMutation,
//   useUpdateSubcategoryMutation,
//   useDeleteSubcategoryMutation,
// } = subcategoryApi; 




import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// import subcategory from '../../../../Backend/jewelry_backend/models/subcategory';

export const inventoryApi = createApi({
  reducerPath: 'inventoryApi',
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
  tagTypes: ['Inventories'],
  endpoints: (builder) => ({
    getInventoryByProductId: builder.query({
        query: (productId) => `/inventory/product/${productId}`,
      }),
    getInventories: builder.query({
      query: () => ({
        // Changed from '/categories' to '/category'
        url: '/inventory',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Inventories'],
      transformResponse: (response) => {
        console.log('Subcategories API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const subcategoryData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Categories count in response:', subcategoryData.length);
        console.log('Categories with is_deleted=true:',
          subcategoryData.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = subcategoryData.map(Inventory => ({
          ...Inventory,
          is_deleted: Inventory.is_deleted === true ||
          Inventory.is_deleted === 1 ||
          Inventory.is_deleted === '1'
        }));
        
        console.log('Processed categories:', processedData.length);
        
        // Return paginated structure if available, otherwise just the processed data
        if (hasResults) {
          return {
            results: processedData,
            count: response.count || processedData.length,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1
          };
        }
        
        return processedData;
      },
    }),
    getInventory: builder.query({
      // Changed from '/categories/' to '/category/'
      query: (id) => `/inventory/${id}`,
      providesTags: (result, error, id) => [{ type: 'Inventories', id }],
    }),
    addInventory: builder.mutation({
      query: (subcategory) => ({
        // Changed from '/categories' to '/category'
        url: '/inventory',
        method: 'POST',
        body: subcategory,
      }),
      invalidatesTags: ['Inventories'],
    }),
    updateInventory: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating category:', id, patch);
        return {
          // Changed from '/categories/' to '/category/'
          url: `/inventory/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['Inventories'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Category update successful:', data);
        } catch (error) {
          console.error('Category update failed:', error);
        }
      },
    }),
    deleteInventory: builder.mutation({
      query: (id) => ({
        // Changed from '/categories/' to '/category/'
        url: `/inventory/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Inventories'],
    }),
  }),
});

export const {
    
  useGetInventoriesQuery,
  useGetInventoryByProductIdQuery,
  useGetInventoryQuery,
  useAddInventoryMutation,
  useUpdateInventoryMutation,
  useDeleteInventoryMutation,
} = inventoryApi;