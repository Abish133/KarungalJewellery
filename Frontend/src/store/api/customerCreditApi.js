import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const customerCreditApi = createApi({
  reducerPath: 'customerCreditApi',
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
  tagTypes: ['CustomerCreditLedger', 'CustomerPaymentHistory'],
  endpoints: (builder) => ({
    getCustomerCreditLedgers: builder.query({
      query: (customerId) => ({
        url: `/credit_ledger/customer/${customerId}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['CustomerCreditLedger'],
      transformResponse: (response) => {
        console.log('Customer Credit Ledger API response:', response);
        if (!response || !response.data) {
          console.error('Invalid customer credit ledger response format:', response);
          return [];
        }
        
        return response.data;
      },
    }),
    
    getCustomerPaymentHistory: builder.query({
      query: (creditId) => ({
        url: `/credit_ledger/payment-history/${creditId}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, creditId) => [{ type: 'CustomerPaymentHistory', id: creditId }],
      transformResponse: (response) => {
        if (!response || !response.data) {
          console.error('Invalid payment history response format:', response);
          return [];
        }
        
        return response.data;
      },
    }),
    
    makeCustomerPayment: builder.mutation({
      query: ({ creditId, paymentData }) => ({
        url: `/credit_ledger/payment/${creditId}`,
        method: 'PUT',
        body: paymentData,
      }),
      invalidatesTags: ['CustomerCreditLedger', 'CustomerPaymentHistory'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Customer payment successful:', data);
        } catch (error) {
          console.error('Customer payment failed:', error);
        }
      },
    }),
  }),
});

export const {
  useGetCustomerCreditLedgersQuery,
  useGetCustomerPaymentHistoryQuery,
  useMakeCustomerPaymentMutation,
} = customerCreditApi; 