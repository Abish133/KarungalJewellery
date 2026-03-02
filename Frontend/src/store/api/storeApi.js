import { apiSlice } from './apiSlice';

export const storeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStores: builder.query({
      query: (params = {}) => ({
        url: '/store',
        method: 'GET',
        params: {
          ...params,
          _t: Date.now()
        },
        cache: 'no-cache'
      }),
      transformResponse: (response) => {
        // Handle both direct data array and nested results format
        if (response && response.results) {
          return {
            results: response.results || [],
            count: response.count || 0,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1
          };
        }
        
        // If there's no pagination structure, return legacy format
        const stores = response.data || [];
        return {
          results: stores,
          count: stores.length,
          totalPages: 1,
          currentPage: 1
        };
      },
      providesTags: ['Stores'],
    }),
    getStoreById: builder.query({
      query: (id) => ({
        url: '/store/getById',
        method: 'POST',
        body: { id },
      }),
      providesTags: (result, error, id) => [{ type: 'Stores', id }],
    }),
    addStore: builder.mutation({
      query: (store) => ({
        url: '/store/',
        method: 'POST',
        body: store,
      }),
      invalidatesTags: ['Stores'],
    }),
    updateStore: builder.mutation({
      query: ({ id, ...store }) => {
        console.log('updateStore: ID received:', id, 'Type:', typeof id);
        console.log('updateStore: Store data:', store);
        return {
          url: `/store/${id}`,
          method: 'PUT',
          body: { id, ...store },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Stores', id },
        'Stores',
      ],
    }),
    deleteStore: builder.mutation({
      query: (id) => {
        console.log('deleteStore: ID received:', id, 'Type:', typeof id);
        return {
          url: `/store/${id}`,
          method: 'DELETE',
          body: { id },
        };
      },
      invalidatesTags: ['Stores'],
    }),
  }),
});

export const {
  useGetStoresQuery,
  useGetStoreByIdQuery,
  useAddStoreMutation,
  useUpdateStoreMutation,
  useDeleteStoreMutation,
} = storeApi;