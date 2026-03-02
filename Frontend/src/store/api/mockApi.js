import { apiSlice } from './apiSlice';
import { categoryApi } from './categoryApi';
import { roleApi } from './roleApi';
import { employeeApi } from './employeeApi';
import { subcategoryApi } from './subcategoryApi';
import { rateApi } from './rateApi';

// Re-export all the actual API calls
// This is a bridge file that will move from mock to real implementation

// Re-export category API queries and mutations
export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;

// Re-export subcategory API queries and mutations
export const {
  useGetSubcategoriesQuery,
  useGetSubcategoryQuery,
  useAddSubcategoryMutation,
  useUpdateSubcategoryMutation,
  useDeleteSubcategoryMutation,
} = subcategoryApi;

// Re-export role API queries and mutations
export const {
  useGetRolesQuery,
  useGetRoleQuery,
  useAddRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi;

// Re-export employee API queries and mutations
export const {
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useAddEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} = employeeApi;

// Re-export rate API queries and mutations
export const {
  useGetRatesQuery,
  useGetRateQuery,
  useAddRateMutation,
  useUpdateRateMutation,
  useDeleteRateMutation,
  useGetLatestRatesQuery,
} = rateApi; 