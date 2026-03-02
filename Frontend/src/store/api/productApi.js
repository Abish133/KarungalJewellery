import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery: fetchBaseQuery({
    // Updated baseUrl to match your API structure
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get token from state if it existsy
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
 
  tagTypes: ['Products'],
  
  endpoints: (builder) => ({
    

    getProducts: builder.query({
      query: () => ({
        // Changed from '/categories' to '/category'
        url: '/product',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Products'],
      transformResponse: (response) => {
        console.log('Products API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const productData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Products count in response:', productData.length);
        console.log('Products with is_deleted=true:',
            productData.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = productData.map(product => ({
          ...product,
          
          is_deleted: product.is_deleted === true ||
          product.is_deleted === 1 ||
          product.is_deleted === '1'
        }));
        
        console.log('Processed Products:', processedData.length);
        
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
    getProduct: builder.query({
      // Changed from '/categories/' to '/category/'
      query: (id) => `/product/${id}`,
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),
    addProduct: builder.mutation({
      query: (product) => ({
        // Changed from '/categories' to '/category'
        url: '/product',
        method: 'POST',
        body: product,
      }),
      
      invalidatesTags: ['Products'],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating product:', id, patch);
        return {
          // Changed from '/categories/' to '/category/'
          url: `/product/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['Products'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Product update successful:', data);
        } catch (error) {
          console.error('Product update failed:', error);
        }
      },
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        // Changed from '/categories/' to '/category/'
        url: `/product/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  
} = productApi;