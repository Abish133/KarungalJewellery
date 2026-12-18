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
  tagTypes: ['EInvoice', 'Reminders', 'Approvals', 'Girvi', 'Pieces', 'Stones', 'OldGold', 'PurchaseReturns', 'Returns', 'Advances', 'Reports', 'Jobs', 'Schemes', 'Transfers', 'Audit', 'Loyalty'],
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

    // ---- piece tags
    getPieces: builder.query({
      query: (params = {}) => ({ url: '/stockdetail/pieces', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Pieces'],
    }),
    generatePieces: builder.mutation({
      query: (body) => ({ url: '/stockdetail/pieces/generate', method: 'POST', body }),
      invalidatesTags: ['Pieces'],
    }),
    updatePiece: builder.mutation({
      query: ({ piece_id, ...body }) => ({ url: `/stockdetail/pieces/${piece_id}`, method: 'PUT', body }),
      invalidatesTags: ['Pieces'],
    }),
    lookupPiece: builder.query({
      query: (code) => `/stockdetail/pieces/lookup/${encodeURIComponent(code)}`,
      transformResponse: (r) => r?.data,
      keepUnusedDataFor: 5,
    }),

    // ---- diamonds / gemstones
    getStones: builder.query({
      query: (productIds) => ({ url: '/stockdetail/stones', params: { product_ids: [].concat(productIds).join(',') } }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Stones'],
    }),
    saveStones: builder.mutation({
      query: ({ product_id, ...body }) => ({ url: `/stockdetail/stones/${product_id}`, method: 'PUT', body }),
      invalidatesTags: ['Stones'],
    }),

    // ---- old gold, melting, buy-back
    getOldGold: builder.query({
      query: (params = {}) => ({ url: '/stockdetail/oldgold', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['OldGold'],
    }),
    setOldGoldPurity: builder.mutation({
      query: ({ exchange_id, purity_percentage }) => ({ url: `/stockdetail/oldgold/${exchange_id}`, method: 'PUT', body: { purity_percentage } }),
      invalidatesTags: ['OldGold'],
    }),
    getMeltBatches: builder.query({
      query: () => '/stockdetail/melting',
      transformResponse: (r) => r?.data || [],
      providesTags: ['OldGold'],
    }),
    createMeltBatch: builder.mutation({
      query: (body) => ({ url: '/stockdetail/melting', method: 'POST', body }),
      invalidatesTags: ['OldGold'],
    }),
    receiveMeltBatch: builder.mutation({
      query: ({ batch_id, ...body }) => ({ url: `/stockdetail/melting/${batch_id}/receive`, method: 'POST', body }),
      invalidatesTags: ['OldGold'],
    }),
    getBuybacks: builder.query({
      query: () => '/stockdetail/buybacks',
      transformResponse: (r) => r?.data || [],
      providesTags: ['OldGold'],
    }),
    getBuybackLines: builder.query({
      query: (customerId) => ({ url: '/stockdetail/buybacks/lines', params: { customer_id: customerId } }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['OldGold'],
    }),
    createBuyback: builder.mutation({
      query: (body) => ({ url: '/stockdetail/buybacks', method: 'POST', body }),
      invalidatesTags: ['OldGold', 'Reports', 'Pieces'],
    }),

    // ---- GST e-invoice
    getEInvoiceBills: builder.query({
      query: (params) => ({ url: '/einvoice', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['EInvoice'],
    }),
    getEInvoiceJson: builder.mutation({
      query: (saleIds) => ({ url: '/einvoice/json', params: { sale_ids: saleIds.join(',') } }),
    }),
    saveIrn: builder.mutation({
      query: ({ sale_id, ...body }) => ({ url: `/einvoice/${sale_id}`, method: 'PUT', body }),
      invalidatesTags: ['EInvoice'],
    }),

    // ---- customer reminders
    getReminders: builder.query({
      query: () => '/reminders',
      transformResponse: (r) => r?.data,
      providesTags: ['Reminders'],
    }),
    getReminderLog: builder.query({
      query: (params = {}) => ({ url: '/reminders/log', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Reminders'],
    }),
    runReminders: builder.mutation({
      query: () => ({ url: '/reminders/run', method: 'POST' }),
      invalidatesTags: ['Reminders'],
    }),
    markReminder: builder.mutation({
      query: (body) => ({ url: '/reminders/mark', method: 'POST', body }),
      invalidatesTags: ['Reminders'],
    }),
    testSms: builder.mutation({
      query: (phone) => ({ url: '/reminders/test-sms', method: 'POST', body: { phone } }),
    }),

    // ---- approvals for big discounts / low rates
    getApprovalSettings: builder.query({
      query: (storeId) => ({ url: '/approvals/settings', params: { store_id: storeId } }),
      transformResponse: (r) => r?.data,
      providesTags: ['Approvals'],
    }),
    saveApprovalSettings: builder.mutation({
      query: (body) => ({ url: '/approvals/settings', method: 'PUT', body }),
      invalidatesTags: ['Approvals'],
    }),
    getApprovals: builder.query({
      query: (params = {}) => ({ url: '/approvals', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Approvals'],
    }),
    getApproval: builder.query({
      query: (id) => `/approvals/${id}`,
      transformResponse: (r) => r?.data,
    }),
    createApproval: builder.mutation({
      query: (body) => ({ url: '/approvals', method: 'POST', body }),
      invalidatesTags: ['Approvals'],
    }),
    decideApproval: builder.mutation({
      query: ({ request_id, ...body }) => ({ url: `/approvals/${request_id}/decide`, method: 'POST', body }),
      invalidatesTags: ['Approvals'],
    }),

    // ---- girvi (gold loans)
    getGirviLoans: builder.query({
      query: (params = {}) => ({ url: '/girvi', params }),
      transformResponse: (r) => r?.data || [],
      providesTags: ['Girvi'],
    }),
    getGirviSummary: builder.query({
      query: (params = {}) => ({ url: '/girvi/summary', params }),
      transformResponse: (r) => r?.data || {},
      providesTags: ['Girvi'],
    }),
    getGirviLoan: builder.query({
      query: (id) => `/girvi/${id}`,
      transformResponse: (r) => r?.data,
      providesTags: ['Girvi'],
    }),
    createGirviLoan: builder.mutation({
      query: (body) => ({ url: '/girvi', method: 'POST', body }),
      invalidatesTags: ['Girvi', 'Reports'],
    }),
    girviAction: builder.mutation({
      query: ({ loan_id, action, ...body }) => ({ url: `/girvi/${loan_id}/${action}`, method: 'POST', body }),
      invalidatesTags: ['Girvi', 'Reports'],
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
  useGetPiecesQuery,
  useGeneratePiecesMutation,
  useUpdatePieceMutation,
  useLazyLookupPieceQuery,
  useGetStonesQuery,
  useSaveStonesMutation,
  useGetOldGoldQuery,
  useSetOldGoldPurityMutation,
  useGetMeltBatchesQuery,
  useCreateMeltBatchMutation,
  useReceiveMeltBatchMutation,
  useGetBuybacksQuery,
  useGetBuybackLinesQuery,
  useCreateBuybackMutation,
  useGetEInvoiceBillsQuery,
  useGetEInvoiceJsonMutation,
  useSaveIrnMutation,
  useGetRemindersQuery,
  useGetReminderLogQuery,
  useRunRemindersMutation,
  useMarkReminderMutation,
  useTestSmsMutation,
  useGetApprovalSettingsQuery,
  useSaveApprovalSettingsMutation,
  useGetApprovalsQuery,
  useGetApprovalQuery,
  useCreateApprovalMutation,
  useDecideApprovalMutation,
  useGetGirviLoansQuery,
  useGetGirviSummaryQuery,
  useGetGirviLoanQuery,
  useCreateGirviLoanMutation,
  useGirviActionMutation,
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
