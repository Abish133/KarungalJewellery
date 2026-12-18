import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/**
 * Endpoints for the newer shop modules: returns & credit notes, advances,
 * reports, orders & repairs, savings schemes, stock transfer and the audit log.
 */
export const opsApi = createApi({
  reducerPath: 'opsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token || localStorage.getItem('token');
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['PurchaseReturns', 'Returns', 'Advances', 'Reports', 'Jobs', 'Schemes', 'Transfers', 'Audit', 'Loyalty'],
  endpoints: (builder) => ({
    // returns / credit notes
    getReturns: builder.query({
      query: (params = {}) => ({ url: '/returns', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Returns'],
    }),
    getReturnableLines: builder.query({
      query: (saleId) => `/returns/sale/${saleId}`,
      transformResponse: (r) => r?.data || null,
      providesTags: ['Returns'],
    }),
    createReturn: builder.mutation({
      query: (body) => ({ url: '/returns', method: 'POST', body }),
      invalidatesTags: ['Returns', 'Reports'],
    }),

    // advances
    getAdvances: builder.query({
      query: (params = {}) => ({ url: '/returns/advances', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Advances'],
    }),
    createAdvance: builder.mutation({
      query: (body) => ({ url: '/returns/advances', method: 'POST', body }),
      invalidatesTags: ['Advances', 'Reports'],
    }),
    closeAdvance: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/returns/advances/${id}/close`, method: 'POST', body }),
      invalidatesTags: ['Advances'],
    }),

    // reports: name is one of daybook, sales-register, gst, stock, weight, outstanding, staff, occasions
    getReport: builder.query({
      query: ({ name, ...params }) => ({ url: `/reports/${name}`, params }),
      transformResponse: (r) => r?.data,
      providesTags: ['Reports'],
      keepUnusedDataFor: 30,
    }),

    // stock verification
    getStockChecks: builder.query({
      query: () => '/stockops/checks',
      transformResponse: (r) => r?.data || [],
      providesTags: ['Transfers'],
    }),
    saveStockCheck: builder.mutation({
      query: (body) => ({ url: '/stockops/checks', method: 'POST', body }),
      invalidatesTags: ['Transfers'],
    }),

    // orders & repairs
    getJobs: builder.query({
      query: (params = {}) => ({ url: '/jobs', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Jobs'],
    }),
    createJob: builder.mutation({
      query: (body) => ({ url: '/jobs', method: 'POST', body }),
      invalidatesTags: ['Jobs'],
    }),
    updateJob: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/jobs/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Jobs'],
    }),
    moveJob: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/jobs/${id}/status`, method: 'POST', body }),
      invalidatesTags: ['Jobs'],
    }),
    getKarigars: builder.query({
      query: () => '/jobs/karigars',
      transformResponse: (r) => r?.data || [],
      providesTags: ['Jobs'],
    }),
    saveKarigar: builder.mutation({
      query: ({ karigar_id, ...body }) => ({ url: karigar_id ? `/jobs/karigars/${karigar_id}` : '/jobs/karigars', method: karigar_id ? 'PUT' : 'POST', body }),
      invalidatesTags: ['Jobs'],
    }),

    // ---- savings schemes & loyalty
    getSchemes: builder.query({
      query: () => '/schemes',
      transformResponse: (r) => r?.data || [],
      providesTags: ['Schemes'],
    }),
    saveScheme: builder.mutation({
      query: ({ scheme_id, ...body }) => ({ url: scheme_id ? `/schemes/${scheme_id}` : '/schemes', method: scheme_id ? 'PUT' : 'POST', body }),
      invalidatesTags: ['Schemes'],
    }),
    getSchemeMembers: builder.query({
      query: (params = {}) => ({ url: '/schemes/members', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Schemes'],
    }),
    enrollScheme: builder.mutation({
      query: (body) => ({ url: '/schemes/members', method: 'POST', body }),
      invalidatesTags: ['Schemes'],
    }),
    payInstallment: builder.mutation({
      query: ({ member_id, ...body }) => ({ url: `/schemes/members/${member_id}/payments`, method: 'POST', body }),
      invalidatesTags: ['Schemes'],
    }),
    redeemScheme: builder.mutation({
      query: ({ member_id, ...body }) => ({ url: `/schemes/members/${member_id}/redeem`, method: 'POST', body }),
      invalidatesTags: ['Schemes'],
    }),
    getLoyalty: builder.query({
      query: (customerId) => `/schemes/loyalty/${customerId}`,
      transformResponse: (r) => r?.data,
      providesTags: ['Loyalty'],
    }),
    redeemPoints: builder.mutation({
      query: ({ customer_id, points }) => ({ url: `/schemes/loyalty/${customer_id}/redeem`, method: 'POST', body: { points } }),
      invalidatesTags: ['Loyalty'],
    }),

    // ---- stock transfers between stores
    getTransfers: builder.query({
      query: (params = {}) => ({ url: '/stockops/transfers', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Transfers'],
    }),
    createTransfer: builder.mutation({
      query: (body) => ({ url: '/stockops/transfers', method: 'POST', body }),
      invalidatesTags: ['Transfers', 'Reports'],
    }),
    finishTransfer: builder.mutation({
      query: ({ transfer_id, action, notes }) => ({ url: `/stockops/transfers/${transfer_id}/${action}`, method: 'POST', body: { notes } }),
      invalidatesTags: ['Transfers', 'Reports'],
    }),

    // ---- purchase returns / debit notes
    getPurchaseReturns: builder.query({
      query: () => '/purchasereturns',
      transformResponse: (r) => r?.data || [],
      providesTags: ['PurchaseReturns'],
    }),
    getReturnablePurchase: builder.query({
      query: (purchaseId) => `/purchasereturns/purchase/${purchaseId}`,
      transformResponse: (r) => r?.data,
      providesTags: ['PurchaseReturns'],
    }),
    createPurchaseReturn: builder.mutation({
      query: (body) => ({ url: '/purchasereturns', method: 'POST', body }),
      invalidatesTags: ['PurchaseReturns', 'Reports'],
    }),

    // ---- audit log (admin)
    getAuditLog: builder.query({
      query: (params = {}) => ({ url: '/audit', params }),
      transformResponse: (r) => r?.data || { rows: [], entities: [] },
      providesTags: ['Audit'],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useGetPurchaseReturnsQuery,
  useGetReturnablePurchaseQuery,
  useCreatePurchaseReturnMutation,
  useGetTransfersQuery,
  useCreateTransferMutation,
  useFinishTransferMutation,
  useGetAuditLogQuery,
  useGetSchemesQuery,
  useSaveSchemeMutation,
  useGetSchemeMembersQuery,
  useEnrollSchemeMutation,
  usePayInstallmentMutation,
  useRedeemSchemeMutation,
  useGetLoyaltyQuery,
  useRedeemPointsMutation,
  useGetJobsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useMoveJobMutation,
  useGetKarigarsQuery,
  useSaveKarigarMutation,
  useGetStockChecksQuery,
  useSaveStockCheckMutation,
  useGetReportQuery,
  useGetReturnsQuery,
  useGetReturnableLinesQuery,
  useCreateReturnMutation,
  useGetAdvancesQuery,
  useCreateAdvanceMutation,
  useCloseAdvanceMutation,
} = opsApi;
