import { apiSlice } from './apiSlice';

export const profileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query({
      query: (id) => `/profile/${id}`,
      transformResponse: (response) => {
        // Transform the response to extract the data object from the API response
        return response.data || null;
      },
      providesTags: (result, error, id) => [{ type: 'Profile', id }],
    }),
    updateProfile: builder.mutation({
      query: ({ employee_id, full_name, phone, profile_image }) => {
        const formData = new FormData();
        formData.append('employee_id', employee_id);
        formData.append('full_name', full_name);
        formData.append('phone', phone);
        if (profile_image) {
          formData.append('profile_image', profile_image);
        }
        return {
          url: '/profile',
          method: 'PUT',
          body: formData,
        };
      },
      transformResponse: (response) => {
        return response.data || null;
      },
      invalidatesTags: (result, error, { employee_id }) => [
        { type: 'Profile', id: employee_id },
      ],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
} = profileApi;