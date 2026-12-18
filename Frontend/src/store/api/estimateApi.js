// import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// export const estimateApi = createApi({
//   reducerPath: 'estimateApi',
//   baseQuery: fetchBaseQuery({ 
//     baseUrl: 'http://localhost:8000/api',
//     prepareHeaders: (headers, { getState }) => {
//       const token = getState().auth.token;
//       if (token) {
//         headers.set('authorization', `Bearer ${token}`);
//       }
//       return headers;
//     },
//   }),
//   tagTypes: ['Estimates', 'Stores', 'Products', 'Customers'],
//   endpoints: (builder) => ({
//     getStores: builder.query({
//       query: () => ({
//         url: '/stores',
//         method: 'GET',
//         params: { _t: Date.now() },
//         cache: 'no-cache'
//       }),
//       providesTags: ['Stores'],
//     }),

//     // getNextEstimateId: builder.query({
//     //   query: () => ({
//     //     url: '/estimates/estimatenumber',
//     //     method: 'GET',
//     //     params: { _t: Date.now() },
//     //     cache: 'no-cache'
//     //   }),
//     //   providesTags: ['Stores'],
//     // }),


//     getNextEstimateId: builder.query({
//   query: () => ({
//     url: '/estimates/estimatenumber',
//     method: 'GET',
//     params: { _t: Date.now() }, // Prevent browser cache
//   }),
//   providesTags: ['Estimates'],
//   refetchOnMountOrArgChange: true, // Force re-fetch on mount
// }),

//     getRates: builder.query({
//       query: () => ({
//         url: '/estimates/rate',
//         method: 'GET',
//         params: { _t: Date.now() },
//         cache: 'no-cache'
//       }),
//       providesTags: ['Stores'],
//       transformResponse: (response) => {
//         console.log('Rates API response:', response);
//         if (!response || !response.data) {
//           console.error('Invalid rates response:', response);
//           return { data: [] };
//         }
//         return response;
//       }
//     }),

//     getProducts: builder.query({
//       query: () => ({
//         url: '/products',
//         method: 'GET',
//         params: { _t: Date.now() },
//         cache: 'no-cache'
//       }),
//       providesTags: ['Products'],
//     }),

//     searchCustomersByPhone: builder.mutation({
//       query: (phone) => ({
//         url: `/customer/search`,
//         method: 'GET',
//         params: { 
//           phone: encodeURIComponent(phone),
//           _t: Date.now()
//         },
//         cache: 'no-cache'
//       }),
//       providesTags: ['Customers'],
//     }),

//     // addEstimate: builder.mutation({
//     //   query: (estimateData) => ({
//     //     url: '/estimates',
//     //     method: 'POST',
//     //     body: estimateData,
//     //   }),
//     //   invalidatesTags: ['Estimates'],
//     // }),

//     getAllEstimates: builder.query({
//       query: () => ({
//         url: '/estimates',
//         method: 'GET',
//         params: { _t: Date.now() },
//         cache: 'no-cache',
//       }),
//       providesTags: ['Estimates'],
//       transformResponse: (response) => response.data,
//     }),

//     deleteEstimate: builder.mutation({
//       query: (estimateId) => ({
//         url: `/estimates/${estimateId}`,
//         method: 'DELETE',
//       }),
//       invalidatesTags: ['Estimates'],
//     }),
    
//     // updateEstimate: builder.mutation({
//     //   query: ({ id, ...estimateData }) => ({
//     //     url: `/estimates/${id}`,
//     //     method: 'PUT',
//     //     body: estimateData,
//     //   }),
//     //   invalidatesTags: ['Estimates'],
//     //   transformErrorResponse: (response) => {
//     //     console.log('Error response:', response);
//     //     return response;
//     //   },
//     // }),


//     updateEstimate: builder.mutation({
//   query: ({ id, ...estimateData }) => ({
//     url: `/estimates/${id}`,
//     method: 'PUT',
//     body: estimateData,
//   }),
//   invalidatesTags: ['Estimates', 'inventory'], // Add 'inventory' to invalidate
//   transformErrorResponse: (response) => {
//     console.log('Error response:', response);
//     return response;
//   },
// }),

//     getAllRateMaster: builder.query({
//       query: () => ({
//         url: '/estimate/rate',
//         method: 'GET',
//       }),
//       providesTags: (result) =>
//         result
//           ? [
//               ...result.map(({ rate_id }) => ({ type: 'RateMasters', id: rate_id })),
//               { type: 'RateMasters', id: 'LIST' },
//             ]
//           : [{ type: 'RateMasters', id: 'LIST' }],
//       transformResponse: (response) => response.data,
//     }),
 
//     // getInventories: builder.query({
//     //   query: () => ({
//     //     url: '/sales/get/inventory',
//     //     method: 'GET',
//     //     params: { _t: Date.now() },
//     //     cache: 'no-cache'
//     //   }),
//     //   providesTags: ['inventory'],
//     // }),

//     addEstimate: builder.mutation({
//   query: (estimateData) => ({
//     url: '/estimates',
//     method: 'POST',
//     body: estimateData,
//   }),
//   invalidatesTags: ['Estimates', 'inventory'], // Add 'inventory' to invalidate
// }),
// getInventories: builder.query({
//   query: () => ({
//     url: '/sales/get/inventory',
//     method: 'GET',
//     params: { _t: Date.now() },
//     cache: 'no-cache',
//   }),
//   providesTags: ['inventory'],
// }),
    
//     getStoreById: builder.query({
//       query: (store_id) => ({
//         url: `/estimates/${store_id}/name`,
//         method: 'GET',
//       }),
//       providesTags: (result, error, store_id) => [{ type: 'Stores', id: store_id }],
//       transformResponse: (response) => response.data,
//     }),
 
//     getEstimateById: builder.query({
//       query: (estimate_id) => ({
//         url: `/estimates/${estimate_id}`,
//         method: 'GET',
//       }),
//       providesTags: (result, error, estimate_id) => [{ type: 'Estimates', id: estimate_id }],
//       transformResponse: (response) => response.data,
//     }),
//   }),
// });

// export const {
//   useGetStoresQuery,
//   useGetNextEstimateIdQuery,
//   useGetRatesQuery,
//   useGetProductsQuery,
//   useSearchCustomersByPhoneMutation,
//   useAddEstimateMutation,
//   useGetAllEstimatesQuery,
//   useDeleteEstimateMutation,
//   useUpdateEstimateMutation,
//   useGetAllRateMasterQuery,
//   useGetEstimateByIdQuery,
//   useGetInventoriesQuery,
//   useGetStoreByIdQuery
// } = estimateApi; 


import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const estimateApi = createApi({
  reducerPath: 'estimateApi',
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
  tagTypes: ['Estimates', 'Stores', 'Products', 'Customers'],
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

    // getNextEstimateId: builder.query({
    //   query: () => ({
    //     url: '/estimates/estimatenumber',
    //     method: 'GET',
    //     params: { _t: Date.now() },
    //     cache: 'no-cache'
    //   }),
    //   providesTags: ['Stores'],
    // }),


    getNextEstimateId: builder.query({
  query: () => ({
    url: '/estimates/estimatenumber',
    method: 'GET',
    params: { _t: Date.now() }, // Prevent browser cache
  }),
  providesTags: ['Estimates'],
  refetchOnMountOrArgChange: true, // Force re-fetch on mount
}),

    getRates: builder.query({
      query: () => ({
        url: '/estimates/rate',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Stores'],
      transformResponse: (response) => {
        console.log('Rates API response:', response);
        if (!response || !response.data) {
          console.error('Invalid rates response:', response);
          return { data: [] };
        }
        return response;
      }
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

    // addEstimate: builder.mutation({
    //   query: (estimateData) => ({
    //     url: '/estimates',
    //     method: 'POST',
    //     body: estimateData,
    //   }),
    //   invalidatesTags: ['Estimates'],
    // }),

    getAllEstimates: builder.query({
      query: () => ({
        url: '/estimates',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache',
      }),
      providesTags: ['Estimates'],
      transformResponse: (response) => response.data,
    }),

    deleteEstimate: builder.mutation({
      query: (arg) => ({
        url: `/estimates/${typeof arg === 'object' ? arg.id : arg}`,
        method: 'DELETE',
        body: typeof arg === 'object' ? { reason: arg.reason } : undefined,
      }),
      invalidatesTags: ['Estimates'],
    }),
    // Estimate -> GST sale invoice (stock is already held by the estimate)
    convertEstimate: builder.mutation({
      query: ({ id, gst_percentage = 3, is_interstate = false }) => ({
        url: `/estimates/${id}/convert`,
        method: 'POST',
        body: { gst_percentage, is_interstate },
      }),
      invalidatesTags: ['Estimates', 'Sales'],
    }),
    
    // updateEstimate: builder.mutation({
    //   query: ({ id, ...estimateData }) => ({
    //     url: `/estimates/${id}`,
    //     method: 'PUT',
    //     body: estimateData,
    //   }),
    //   invalidatesTags: ['Estimates'],
    //   transformErrorResponse: (response) => {
    //     console.log('Error response:', response);
    //     return response;
    //   },
    // }),


    updateEstimate: builder.mutation({
  query: ({ id, ...estimateData }) => ({
    url: `/estimates/${id}`,
    method: 'PUT',
    body: estimateData,
  }),
  invalidatesTags: ['Estimates', 'inventory'], // Add 'inventory' to invalidate
  transformErrorResponse: (response) => {
    console.log('Error response:', response);
    return response;
  },
}),

    getAllRateMaster: builder.query({
      query: () => ({
        url: '/estimate/rate',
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

    addEstimate: builder.mutation({
  query: (estimateData) => ({
    url: '/estimates',
    method: 'POST',
    body: estimateData,
  }),
  invalidatesTags: ['Estimates', 'inventory'], // Add 'inventory' to invalidate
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
    
    getStoreById: builder.query({
      query: (store_id) => ({
        url: `/estimates/${store_id}/name`,
        method: 'GET',
      }),
      providesTags: (result, error, store_id) => [{ type: 'Stores', id: store_id }],
      transformResponse: (response) => response.data,
    }),
 
    getEstimateById: builder.query({
      query: (estimate_id) => ({
        url: `/estimates/${estimate_id}`,
        method: 'GET',
      }),
      providesTags: (result, error, estimate_id) => [{ type: 'Estimates', id: estimate_id }],
      transformResponse: (response) => response.data,
    }),
  }),
});

export const {
  useGetStoresQuery,
  useGetNextEstimateIdQuery,
  useGetRatesQuery,
  useGetProductsQuery,
  useSearchCustomersByPhoneMutation,
  useAddEstimateMutation,
  useGetAllEstimatesQuery,
  useDeleteEstimateMutation,
  useConvertEstimateMutation,
  useUpdateEstimateMutation,
  useGetAllRateMasterQuery,
  useGetEstimateByIdQuery,
  useGetInventoriesQuery,
  useGetStoreByIdQuery
} = estimateApi; 