import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const setupApi = createApi({
  reducerPath: 'setupApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    checkSetupStatus: builder.query({
      query: () => ({
        url: '/setup/status',
        method: 'GET',
      }),
      transformResponse: (response) => response?.data || { canSetup: false },
    }),
    createSetup: builder.mutation({
      query: (data) => ({
        url: '/setup',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response) => response,
    }),
  }),
});

export const { useCheckSetupStatusQuery, useCreateSetupMutation } = setupApi;
