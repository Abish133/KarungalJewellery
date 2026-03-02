
// import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// export const categoryApi = createApi({
//   reducerPath: 'categoryApi',
//   baseQuery: fetchBaseQuery({ 
//     baseUrl: 'http://localhost:8000/api/v1',
//     prepareHeaders: (headers, { getState }) => {
//       // Get token from state if it exists
//       const token = getState().auth.token;
//       if (token) {
//         headers.set('authorization', `Bearer ${token}`);
//       }
//       return headers;
//     },
//   }),
//   tagTypes: ['Categories'],
//   endpoints: (builder) => ({
//     getCategories: builder.query({
//       query: () => ({
//         url: '/categories',
//         method: 'GET',
//         params: { _t: Date.now() },
//         cache: 'no-cache'
//       }),
//       providesTags: ['Categories'],
//       transformResponse: (response) => {
//         console.log('Categories API raw response:', response);
//         if (!response || !response.data) {
//           console.error('Invalid response format:', response);
//           return [];
//         }
//         console.log('Categories count in response:', response.data.length);
//         console.log('Categories with is_deleted=true:', 
//           response.data.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
        
//         // Ensure is_deleted is properly converted to boolean
//         const processedData = response.data.map(category => ({
//           ...category,
//           is_deleted: category.is_deleted === true || 
//                      category.is_deleted === 1 || 
//                      category.is_deleted === '1'
//         }));
        
//         console.log('Processed categories:', processedData.length);
//         return processedData;
//       },
//     }),
//     getCategory: builder.query({
//       query: (id) => `/categories/${id}`,
//       providesTags: (result, error, id) => [{ type: 'Categories', id }],
//     }),
//     addCategory: builder.mutation({
//       query: (category) => ({
//         url: '/categories',
//         method: 'POST',
//         body: category,
//       }),
//       invalidatesTags: ['Categories'],
//     }),
//     updateCategory: builder.mutation({
//       query: ({ id, ...patch }) => {
//         console.log('Updating category:', id, patch);
//         return {
//           url: `/categories/${id}`,
//           method: 'PUT',
//           body: patch,
//         };
//       },
//       invalidatesTags: ['Categories'],
//       async onQueryStarted(args, { dispatch, queryFulfilled }) {
//         try {
//           const { data } = await queryFulfilled;
//           console.log('Category update successful:', data);
//         } catch (error) {
//           console.error('Category update failed:', error);
//         }
//       },
//     }),
//     deleteCategory: builder.mutation({
//       query: (id) => ({
//         url: `/categories/${id}`,
//         method: 'DELETE',
//       }),
//       invalidatesTags: ['Categories'],
//     }),
//   }),
// });

// export const {
//   useGetCategoriesQuery,
//   useGetCategoryQuery,
//   useAddCategoryMutation,
//   useUpdateCategoryMutation,
//   useDeleteCategoryMutation,
// } = categoryApi; 

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const categoryApi = createApi({
  reducerPath: 'categoryApi',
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
  tagTypes: ['Categories'],
  endpoints: (builder) => ({
    getCategories: builder.query({
      query: (params = {}) => ({
        // Changed from '/categories' to '/category'
        url: '/category',
        method: 'GET',
        params: { 
          ...params,
          _t: Date.now() 
        },
        cache: 'no-cache'
      }),
      providesTags: ['Categories'],
      transformResponse: (response) => {
        console.log('Categories API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const categoryData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Categories count in response:', categoryData.length);
        console.log('Categories with is_deleted=true:',
          categoryData.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = categoryData.map(category => ({
          ...category,
          is_deleted: category.is_deleted === true ||
                    category.is_deleted === 1 ||
                    category.is_deleted === '1'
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
    getCategory: builder.query({
      // Changed from '/categories/' to '/category/'
      query: (id) => `/category/${id}`,
      providesTags: (result, error, id) => [{ type: 'Categories', id }],
    }),
    addCategory: builder.mutation({
      query: (category) => ({
        // Changed from '/categories' to '/category'
        url: '/category',
        method: 'POST',
        body: category,
      }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating category:', id, patch);
        return {
          // Changed from '/categories/' to '/category/'
          url: `/category/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['Categories'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Category update successful:', data);
        } catch (error) {
          console.error('Category update failed:', error);
        }
      },
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({
        // Changed from '/categories/' to '/category/'
        url: `/category/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;