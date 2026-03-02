import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const creditLedgerApi = createApi({
  reducerPath: 'creditLedgerApi',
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
  tagTypes: ['CreditLedger', 'PaymentHistory'],
  endpoints: (builder) => ({
    getVendorCreditLedgers: builder.query({
      query: (vendorId) => ({
        url: `/credit_ledger/vendor/${vendorId}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['CreditLedger'],
      transformResponse: (response) => {
        console.log('Credit Ledger API response:', response);
        if (!response || !response.data) {
          console.error('Invalid credit ledger response format:', response);
          return [];
        }
        
        return response.data;
      },
    }),
    
    getPaymentHistory: builder.query({
      query: (creditId) => ({
        url: `/credit_ledger/payment-history/${creditId}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, creditId) => [{ type: 'PaymentHistory', id: creditId }],
      transformResponse: (response) => {
        if (!response || !response.data) {
          console.error('Invalid payment history response format:', response);
          return [];
        }
        
        return response.data;
      },
    }),
    
    makePayment: builder.mutation({
      query: ({ creditId, paymentData }) => ({
        url: `/credit_ledger/payment/${creditId}`,
        method: 'PUT',
        body: paymentData,
      }),
      invalidatesTags: ['CreditLedger', 'PaymentHistory'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Payment successful:', data);
        } catch (error) {
          console.error('Payment failed:', error);
        }
      },
    }),
  }),
});

export const {
  useGetVendorCreditLedgersQuery,
  useGetPaymentHistoryQuery,
  useMakePaymentMutation,
} = creditLedgerApi; 