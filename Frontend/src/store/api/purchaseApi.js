import { apiSlice } from './apiSlice';

export const purchaseApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPurchases: builder.query({
      query: () => '/purchase',
      providesTags: ['Purchases'],
    }),
    getPurchaseById: builder.query({
      query: (id) => `/purchase/${id}`,
      providesTags: (result, error, id) => [{ type: 'Purchases', id }],
    }),
    
    
    addPurchase: builder.mutation({
      query: (purchase) => ({
        url: '/purchase/',
        method: 'POST',
        body: purchase,
      }),
      invalidatesTags: ['Purchases'],
    }),
    updatePurchase: builder.mutation({
      query: ({ id, ...purchase }) => {
        console.log('updatePurchase: ID received:', id, 'Type:', typeof id);
        console.log('updatePurchase: Purchase data:', purchase);
        return {
          url: `/purchase/${id}`,
          method: 'PUT',
          body: { id, ...purchase },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Purchases', id },
        'Purchases',
      ],
    }),
    deletePurchase: builder.mutation({
      query: (id) => {
        console.log('deletePurchase: ID received:', id, 'Type:', typeof id);
        return {
          url: `/purchase/${id}`,
          method: 'DELETE',
          body: { id },
        };
      },
      invalidatesTags: ['Purchases'],
    }),
  }),
});

export const {
  useGetPurchasesQuery,
  useGetPurchaseByIdQuery,
  useAddPurchaseMutation,
  useUpdatePurchaseMutation,
  useDeletePurchaseMutation,
} = purchaseApi;