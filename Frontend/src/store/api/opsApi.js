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
  tagTypes: ['Returns', 'Advances', 'Reports', 'Jobs', 'Schemes', 'Transfers', 'Audit'],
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
  }),
});

export const {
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
