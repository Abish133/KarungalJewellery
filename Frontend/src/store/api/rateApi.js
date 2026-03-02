import { apiSlice } from "./apiSlice";

export const rateApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRates: builder.query({
      query: (params = {}) => ({
        url: '/rates',
        method: 'GET',
        params: {
          ...params,
          _t: Date.now()
        },
        cache: 'no-cache'
      }),
      providesTags: ['Rates'],
      transformResponse: (response) => {
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const rateData = hasResults ? response.results : (Array.isArray(response) ? response : []);
        
        // Ensure is_deleted is properly converted to boolean
        const processedData = rateData.map(rate => ({
          ...rate,
          is_deleted: rate.is_deleted === true ||
                    rate.is_deleted === 1 ||
                    rate.is_deleted === '1'
        }));
        
        // Return paginated structure if available, otherwise just the processed data
        if (hasResults) {
          return {
            results: processedData,
            count: response.count || processedData.length,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1
          };
        }
        
        return { results: processedData, count: processedData.length, totalPages: 1, currentPage: 1 };
      },
    }),
    getRate: builder.query({
      query: (id) => ({
        url: `/rates/${id}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, id) => [{ type: 'Rates', id }],
    }),
    getRatesByCategory: builder.query({
      query: (categoryId) => ({
        url: `/rates/category/${categoryId}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, categoryId) => [
        { type: 'Rates', id: `CATEGORY-${categoryId}` },
        'Rates',
      ],
    }),
    getLatestRates: builder.query({
      query: () => ({
        url: '/rates/latest',
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: ['Rates'],
    }),
    addRate: builder.mutation({
      query: (rate) => {
        // Get the current user ID from localStorage
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        return {
          url: '/rates',
          method: 'POST',
          body: {
            ...rate,
            created_by: userId,
            updated_by: userId
          },
        };
      },
      invalidatesTags: ['Rates'],
    }),
    updateRate: builder.mutation({
      query: ({ id, ...rate }) => {
        // Get the current user ID for updated_by
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        return {
          url: `/rates/${id}`,
          method: 'PUT',
          body: {
            ...rate,
            updated_by: userId
          },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Rates', id },
        'Rates',
      ],
    }),
    deleteRate: builder.mutation({
      query: (id) => ({
        url: `/rates/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Rates'],
    }),
  }),
});

export const {
  useGetRatesQuery,
  useGetRateQuery,
  useGetRatesByCategoryQuery,
  useGetLatestRatesQuery,
  useAddRateMutation,
  useUpdateRateMutation,
  useDeleteRateMutation,
} = rateApi; 