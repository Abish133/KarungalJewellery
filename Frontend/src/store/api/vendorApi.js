import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const vendorApi = createApi({
  reducerPath: 'vendorApi',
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
  tagTypes: ['Vendors'],
  endpoints: (builder) => ({
    getVendors: builder.query({
      query: (params = {}) => ({
        url: '/vendor',
        method: 'GET',
        params: {
          ...params,
          _t: Date.now()
        },
        cache: 'no-cache'
      }),
      providesTags: ['Vendors'],
      transformResponse: (response) => {
        console.log('Vendors API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const vendorData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);
        
        console.log('Vendors count in response:', vendorData.length);
        console.log('Vendors with is_deleted=true:',
          vendorData.filter(v => v.is_deleted === true || v.is_deleted === 1 || v.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean and purity_percentage to float
        const processedData = vendorData.map(vendor => ({
          ...vendor,
          is_deleted: vendor.is_deleted === true ||
                     vendor.is_deleted === 1 ||
                     vendor.is_deleted === '1',
          purity_percentage: vendor.purity_percentage ? parseFloat(vendor.purity_percentage) : null
        }));
        
        console.log('Processed vendors:', processedData.length);
        
        // Return paginated structure if available, otherwise just the processed data
        if (hasResults) {
          return {
            results: processedData,
            count: response.count || processedData.length,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1
          };
        }
        
        return {
          results: processedData,
          count: processedData.length,
          totalPages: 1,
          currentPage: 1
        };
      },
    }),
    getVendor: builder.query({
      query: (id) => ({
        url: `/vendor/${id}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, id) => [{ type: 'Vendors', id }],
    }),
    addVendor: builder.mutation({
      query: (vendor) => {
        // Get the current user ID from localStorage
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        return {
          url: '/vendor',
          method: 'POST',
          body: {
            ...vendor,
            created_by: userId,
            updated_by: userId
          },
        };
      },
      invalidatesTags: ['Vendors'],
    }),
    updateVendor: builder.mutation({
      query: ({ id, ...patch }) => {
        // Get the current user ID for updated_by
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        console.log('Updating vendor:', id, patch);
        return {
          url: `/vendor/${id}`,
          method: 'PUT',
          body: {
            ...patch,
            updated_by: userId
          },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Vendors', id },
        'Vendors',
      ],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Vendor update successful:', data);
        } catch (error) {
          console.error('Vendor update failed:', error);
        }
      },
    }),
    deleteVendor: builder.mutation({
      query: (id) => ({
        url: `/vendor/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Vendors'],
    }),
  }),
});

export const {
  useGetVendorsQuery,
  useGetVendorQuery,
  useAddVendorMutation,
  useUpdateVendorMutation,
  useDeleteVendorMutation,
} = vendorApi;