import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const customerApi = createApi({
  reducerPath: 'customerApi',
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
  tagTypes: ['Customers'],
  endpoints: (builder) => ({
    getCustomers: builder.query({
      query: () => ({
        url: '/customer',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Customers'],
      transformResponse: (response) => {
        console.log('Customers API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const customerData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Customers count in response:', customerData.length);
        console.log('Customers with is_deleted=true:',
          customerData.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = customerData.map(customer => ({
          ...customer,
          is_deleted: customer.is_deleted === true ||
                    customer.is_deleted === 1 ||
                    customer.is_deleted === '1'
        }));
        
        console.log('Processed customers:', processedData.length);
        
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
    getCustomer: builder.query({
      query: (id) => `/customer/${id}`,
      providesTags: (result, error, id) => [{ type: 'Customers', id }],
    }),
    addCustomer: builder.mutation({
      query: (customer) => ({
        url: '/customer',
        method: 'POST',
        body: customer,
      }),
      invalidatesTags: ['Customers'],
    }),
    updateCustomer: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating customer:', id, patch);
        return {
          url: `/customer/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['Customers'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Customer update successful:', data);
        } catch (error) {
          console.error('Customer update failed:', error);
        }
      },
    }),
    deleteCustomer: builder.mutation({
      query: (id) => ({
        url: `/customer/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Customers'],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerQuery,
  useAddCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
} = customerApi;