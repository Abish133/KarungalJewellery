import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const exchangeApi = createApi({
  reducerPath: 'exchangeApi',
  baseQuery: fetchBaseQuery({
    // Updated baseUrl to match your API structure
    baseUrl: 'http://localhost:8000/api',
    prepareHeaders: (headers, { getState }) => {
      // Get token from state if it exists
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Exchanges'],
  endpoints: (builder) => ({
    getExchanges: builder.query({
      query: () => ({
        url: '/exchange',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Exchanges'],
      transformResponse: (response) => {
        console.log('Exchanges API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const exchangeData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Exchanges count in response:', exchangeData.length);
        console.log('Exchanges with is_deleted=true:',
          exchangeData.filter(e => e.is_deleted === true || e.is_deleted === 1 || e.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = exchangeData.map(exchange => ({
          ...exchange,
          is_deleted: exchange.is_deleted === true ||
                    exchange.is_deleted === 1 ||
                    exchange.is_deleted === '1'
        }));
        
        console.log('Processed exchanges:', processedData.length);
        
        // Return paginated structure if available, otherwise just the processed data
        if (hasResults) {
          return {
            results: processedData,
            count: response.count || processedData.length,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1
          };
        }
        
        return processedData;
      },
    }),
    getExchange: builder.query({
      query: (id) => `/exchange/${id}`,
      providesTags: (result, error, id) => [{ type: 'Exchanges', id }],
    }),
    addExchange: builder.mutation({
      query: (exchange) => ({
        url: '/exchange',
        method: 'POST',
        body: exchange,
      }),
      invalidatesTags: ['Exchanges'],
    }),
    updateExchange: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating exchange:', id, patch);
        return {
          url: `/exchange/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: ['Exchanges'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Exchange update successful:', data);
        } catch (error) {
          console.error('Exchange update failed:', error);
        }
      },
    }),
    deleteExchange: builder.mutation({
      query: (id) => ({
        url: `/exchange/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Exchanges'],
    }),
  }),
});

export const {
  useGetExchangesQuery,
  useGetExchangeQuery,
  useAddExchangeMutation,
  useUpdateExchangeMutation,
  useDeleteExchangeMutation,
} = exchangeApi;