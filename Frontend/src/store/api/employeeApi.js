// import { apiSlice } from './apiSlice';

// export const employeeApi = apiSlice.injectEndpoints({
//   endpoints: (builder) => ({
//     getEmployees: builder.query({
//       query: () => '/employee',
//       transformResponse: (response) => {
//         // Transform the response to extract the data array from the API response
//         return response.data || [];
//       },
//       providesTags: ['Employees'],
//     }),
//     getEmployee: builder.query({
//       query: (id) => `/employee/${id}`,
//       transformResponse: (response) => {
//         // Transform the response to extract the data object from the API response
//         return response.data || null;
//       },
//       providesTags: (result, error, id) => [{ type: 'Employees', id }],
//     }),
//     addEmployee: builder.mutation({
//       query: (employee) => ({
//         url: '/employee',
//         method: 'POST',
//         body: employee,
//       }),
//       transformResponse: (response) => {
//         return response.data || null;
//       },
//       invalidatesTags: ['Employees'],
//     }),
//     updateEmployee: builder.mutation({
//       query: (employee) => ({
//         url: `/employee/${employee.employee_id}`,
//         method: 'PUT',
//         body: employee,
//       }),
//       transformResponse: (response) => {
//         return response.data || null;
//       },
//       invalidatesTags: (result, error, arg) => [
//         { type: 'Employees', id: arg.employee_id },
//         'Employees'
//       ],
//     }),
//     deleteEmployee: builder.mutation({
//       query: (id) => ({
//         url: `/employee/${id}`,
//         method: 'DELETE',
//         body: { id },
//       }),
//       invalidatesTags: ['Employees'],
//     }),
//     getEmployeesByRole: builder.query({
//       query: (roleId) => `/employee/role/${roleId}`,
//       transformResponse: (response) => {
//         return response.data || [];
//       },
//       providesTags: (result, error, roleId) => [
//         { type: 'Employees', id: `ROLE-${roleId}` },
//         'Employees',
//       ],
//     }),
//   }),
// });

// export const {
//   useGetEmployeesQuery,
//   useGetEmployeeQuery,
//   useAddEmployeeMutation,
//   useUpdateEmployeeMutation,
//   useDeleteEmployeeMutation,
//   useGetEmployeesByRoleQuery,
// } = employeeApi; 
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const employeeApi = createApi({
  reducerPath: 'employeeApi',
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
  tagTypes: ['Employees'],
  endpoints: (builder) => ({
    getEmployees: builder.query({
      query: (params = {}) => ({
        url: '/employee',
        method: 'GET',
        params: { 
          ...params,
          _t: Date.now() 
        },
        cache: 'no-cache',
      }),
      providesTags: ['Employees'],
      transformResponse: (response) => {
        console.log('Employees API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }

        const hasResults = response.results && Array.isArray(response.results);
        const employeeData = hasResults ? response.results : (Array.isArray(response.data) ? response.data : []);

        console.log('Employees count in response:', employeeData.length);
        console.log(
          'Employees with is_deleted=true:',
          employeeData.filter((e) => e.is_deleted === true || e.is_deleted === 1 || e.is_deleted === '1').length
        );

        const processedData = employeeData.map((employee) => ({
          ...employee,
          is_deleted: employee.is_deleted === true || employee.is_deleted === 1 || employee.is_deleted === '1',
        }));

        console.log('Processed employees:', processedData.length);

        if (hasResults) {
          return {
            results: processedData,
            count: response.count || processedData.length,
            totalPages: response.totalPages || 1,
            currentPage: response.currentPage || 1,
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
    getEmployee: builder.query({
      query: (id) => `/employee/${id}`,
      providesTags: (result, error, id) => [{ type: 'Employees', id }],
      transformResponse: (response) => {
        if (!response || !response.data) {
          return null;
        }
        return {
          ...response.data,
          is_deleted: response.data.is_deleted === true || response.data.is_deleted === 1 || response.data.is_deleted === '1',
        };
      },
    }),
    addEmployee: builder.mutation({
      query: (employee) => ({
        url: '/employee',
        method: 'POST',
        body: employee,
      }),
      invalidatesTags: ['Employees'],
      transformResponse: (response) => {
        return response.data || null;
      },
    }),
    updateEmployee: builder.mutation({
      query: ({ id, ...patch }) => {
        console.log('Updating employee:', id, patch);
        return {
          url: `/employee/${id}`,
          method: 'PUT',
          body: patch,
        };
      },
      invalidatesTags: (result, error, arg) => [{ type: 'Employees', id: arg.id }, 'Employees'],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Employee update successful:', data);
        } catch (error) {
          console.error('Employee update failed:', error);
        }
      },
    }),
    deleteEmployee: builder.mutation({
      query: (id) => ({
        url: `/employee/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Employees'],
    }),
    getEmployeesByRole: builder.query({
      query: (roleId) => `/employee/role/${roleId}`,
      providesTags: (result, error, roleId) => [{ type: 'Employees', id: `ROLE-${roleId}` }, 'Employees'],
      transformResponse: (response) => {
        const employeeData = response.data || [];
        return employeeData.map((employee) => ({
          ...employee,
          is_deleted: employee.is_deleted === true || employee.is_deleted === 1 || employee.is_deleted === '1',
        }));
      },
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useAddEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useGetEmployeesByRoleQuery,
} = employeeApi;