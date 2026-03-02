import { apiSlice } from './apiSlice';

export const roleApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query({
      query: (params = {}) => ({
        url: '/roles',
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
        const roles = response.data || [];
        return {
          results: roles,
          count: roles.length,
          totalPages: 1,
          currentPage: 1
        };
      },
      providesTags: ['Roles'],
    }),
    getRole: builder.query({
      query: (id) => `/roles/${id}`,
      transformResponse: (response) => {
        // Handle both direct data and nested data format
        if (response && response.results && response.results.length === 1) {
          return response.results[0];
        }
        return response.data || null;
      },
      providesTags: (result, error, id) => [{ type: 'Roles', id }],
    }),
    addRole: builder.mutation({
      query: (role) => ({
        url: '/roles',
        method: 'POST',
        body: role,
      }),
      transformResponse: (response) => response.data || null,
      invalidatesTags: ['Roles'],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...role }) => ({
        url: `/roles/${id}`,
        method: 'PUT',
        body: role,
      }),
      transformResponse: (response) => response.data || null,
      invalidatesTags: (result, error, { id }) => [
        { type: 'Roles', id },
        'Roles',
      ],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/roles/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Roles'],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetRoleQuery,
  useAddRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi; 