import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const salesApi = createApi({
  reducerPath: 'salesApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Sales', 'Stores', 'Products', 'Customers'],
  endpoints: (builder) => ({
    getStores: builder.query({
      query: () => ({
        url: '/stores',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Stores'],
    }),

    // getNextInvoiceId: builder.query({
    //   query: () => ({
    //     url: '/sales/invoice',
    //     method: 'GET',
    //     params: { _t: Date.now() },
    //     cache: 'no-cache'
    //   }),
    //   providesTags: ['Stores'],
    // }),
getNextInvoiceId: builder.query({
  query: () => ({
    url: '/sales/invoice',
    method: 'GET',
    params: { _t: Date.now() },
    cache: 'no-cache',
  }),
  providesTags: (result) => [{ type: 'Stores', id: 'LATEST_INVOICE' }],
  refetchOnMountOrArgChange: true, // Ensure refetch on component mount
  keepUnusedDataFor: 0, // Do not keep cache
}),


    getRates: builder.query({
      query: () => ({
        url: '/sales/rate',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Stores'],
    }),

    getProducts: builder.query({
      query: () => ({
        url: '/products',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Products'],
    }),

    searchCustomersByPhone: builder.mutation({
      query: (phone) => ({
        url: `/customer/search`,
        method: 'GET',
        params: { 
          phone: encodeURIComponent(phone),
          _t: Date.now()
        },
        cache: 'no-cache'
      }),
      providesTags: ['Customers'],
    }),


    getInventories: builder.query({
  query: () => ({
    url: '/sales/get/inventory',
    method: 'GET',
    params: { _t: Date.now() },
    cache: 'no-cache',
  }),
  providesTags: ['inventory'],
}),
updateSale: builder.mutation({
  query: ({ id, ...saleData }) => ({
    url: `/sales/${id}`,
    method: 'PUT',
    body: saleData,
  }),
  invalidatesTags: ['Sales', 'inventory'], // Add 'inventory' to invalidate
  transformErrorResponse: (response) => {
    console.log('Error response:', response);
    return response;
  },
}),
addSale: builder.mutation({
  query: (saleData) => ({
    url: '/sales',
    method: 'POST',
    body: saleData,
  }),
  invalidatesTags: ['Sales', 'inventory'], // Add 'inventory' to invalidate
}),

    // addSale: builder.mutation({
    //   query: (saleData) => ({
    //     url: '/sales',
    //     method: 'POST',
    //     body: saleData,
    //   }),
    //   invalidatesTags: ['Sales'],
    // }),

    addEstimate: builder.mutation({
      query: (estimateData) => ({
        url: '/estimates',
        method: 'POST',
        body: estimateData,
      }),
      invalidatesTags: ['Sales'],
    }),

    getAllSales: builder.query({
      query: () => ({
        url: '/sales',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache',
      }),
      providesTags: ['Sales'],
      transformResponse: (response) => response.data,
    }),

    deleteSale: builder.mutation({
      query: (saleId) => ({
        url: `/sales/${saleId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sales'],
    }),
    // Cancel an invoice: keeps the bill, restores stock, closes its dues
    cancelSale: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/sales/${id}/cancel`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Sales'],
    }),
    
    // updateSale: builder.mutation({
    //   query: ({ id, ...saleData }) => ({
    //     url: `/sales/${id}`,
    //     method: 'PUT',
    //     body: saleData,
    //   }),
    //   invalidatesTags: ['Sales'],
    //   transformErrorResponse: (response) => {
    //     console.log('Error response:', response);
    //     return response;
    //   },
    // }),
    getAllRateMaster: builder.query({
      query: () => ({
        url: '/sale/rate',
        method: 'GET',
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ rate_id }) => ({ type: 'RateMasters', id: rate_id })),
              { type: 'RateMasters', id: 'LIST' },
            ]
          : [{ type: 'RateMasters', id: 'LIST' }],
      transformResponse: (response) => response.data,
    }),
 
    // getInventories: builder.query({
    //   query: () => ({
    //     url: '/sales/get/inventory',
    //     method: 'GET',
    //     params: { _t: Date.now() },
    //     cache: 'no-cache'
    //   }),
    //   providesTags: ['inventory'],
    // }),

    getStoreById: builder.query({
      query: (store_id) => ({
        url: `/sales/${store_id}/name`,
        method: 'GET',
      }),
      providesTags: (result, error, store_id) => [{ type: 'Stores', id: store_id }],
      transformResponse: (response) => response.data,
    }),
 
    getSaleById: builder.query({
      query: (sale_id) => ({
        url: `/sales/${sale_id}`,
        method: 'GET',
      }),
      providesTags: (result, error, sale_id) => [{ type: 'Sales', id: sale_id }],
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetStoresQuery,
  useGetNextInvoiceIdQuery,
  useGetRatesQuery,
  useGetProductsQuery,
  useSearchCustomersByPhoneMutation,
  useAddSaleMutation,
  useCancelSaleMutation,
  useAddEstimateMutation,
  useGetAllSalesQuery,
  useDeleteSaleMutation,
  useUpdateSaleMutation,
  useGetAllRateMasterQuery,
  useGetSaleByIdQuery,
  useGetInventoriesQuery,
  useGetStoreByIdQuery
} = salesApi;