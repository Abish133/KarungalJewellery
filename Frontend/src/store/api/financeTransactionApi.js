import { apiSlice } from './apiSlice';

export const financeTransactionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceTransactions: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => `/financeTransaction?page=${page}&limit=${limit}`,
      providesTags: ['FinanceTransactions'],
    }),
    getFinanceTransactionById: builder.query({
      query: (id) => ({
        url: '/financeTransaction/getById',
        method: 'POST',
        body: { id },
      }),
      providesTags: (result, error, id) => [{ type: 'FinanceTransactions', id }],
    }),
    addFinanceTransaction: builder.mutation({
      query: (transaction) => ({
        url: '/financeTransaction/',
        method: 'POST',
        body: transaction,
      }),
      invalidatesTags: ['FinanceTransactions'],
    }),
    updateFinanceTransaction: builder.mutation({
      query: ({ id, ...transaction }) => {
        console.log('updateFinanceTransaction: ID received:', id, 'Type:', typeof id);
        console.log('updateFinanceTransaction: Transaction data:', transaction);
        return {
          url: `/financeTransaction/${id}`,
          method: 'PUT',
          body: { id, ...transaction },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'FinanceTransactions', id },
        'FinanceTransactions',
      ],
    }),
    deleteFinanceTransaction: builder.mutation({
      query: (id) => {
        console.log('deleteFinanceTransaction: ID received:', id, 'Type:', typeof id);
        return {
          url: `/financeTransaction/${id}`,
          method: 'DELETE',
          body: { id },
        };
      },
      invalidatesTags: ['FinanceTransactions'],
    }),
    // permanentlyDeleteFinanceTransaction: builder.mutation({
    //   query: (id) => {
    //     console.log('permanentlyDeleteFinanceTransaction: ID received:', id, 'Type:', typeof id);
    //     return {
    //       url: `/finance-transaction/permanent/${id}`,
    //       method: 'DELETE',
    //       body: { id },
    //     };
    //   },
    //   invalidatesTags: ['FinanceTransactions'],
    // }),
  }),
});

export const {
  useGetFinanceTransactionsQuery,
  useGetFinanceTransactionByIdQuery,
  useAddFinanceTransactionMutation,
  useUpdateFinanceTransactionMutation,
  useDeleteFinanceTransactionMutation
} = financeTransactionApi;