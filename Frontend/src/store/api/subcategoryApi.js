// import { apiSlice } from './apiSlice';

// export const subcategoryApi = apiSlice.injectEndpoints({
//   endpoints: (builder) => ({
//     getSubcategories: builder.query({
//       query: () => '/subcategories',
//       providesTags: ['Subcategories'],
//     }),
//     getSubcategory: builder.query({
//       query: (id) => `/subcategories/${id}`,
//       providesTags: (result, error, id) => [{ type: 'Subcategories', id }],
//     }),
//     addSubcategory: builder.mutation({
//       query: (subcategory) => ({
//         url: '/subcategories',
//         method: 'POST',
//         body: subcategory,
//       }),
//       invalidatesTags: ['Subcategories'],
//     }),
//     updateSubcategory: builder.mutation({
//       query: ({ id, ...subcategory }) => ({
//         url: `/subcategories/${id}`,
//         method: 'PUT',
//         body: subcategory,
//       }),
//       invalidatesTags: (result, error, { id }) => [
//         { type: 'Subcategories', id },
//         'Subcategories',
//       ],
//     }),
//     deleteSubcategory: builder.mutation({
//       query: (id) => ({
//         url: `/subcategories/${id}`,
//         method: 'DELETE',
//       }),
//       invalidatesTags: ['Subcategories'],
//     }),
//   }),
// });

// export const {
//   useGetSubcategoriesQuery,
//   useGetSubcategoryQuery,
//   useAddSubcategoryMutation,
//   useUpdateSubcategoryMutation,
//   useDeleteSubcategoryMutation,
// } = subcategoryApi; 




import { apiSlice } from './apiSlice';

export const subcategoryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSubcategories: builder.query({
      query: (params = {}) => ({
        url: '/subcategory',
        method: 'GET',
        params: {
          ...params,
          _t: Date.now()
        },
        cache: 'no-cache'
      }),
      providesTags: ['Subcategories'],
      transformResponse: (response) => {
        console.log('Subcategories API raw response:', response);
        if (!response) {
          console.error('Invalid response format:', response);
          return { results: [], count: 0, totalPages: 0, currentPage: 1 };
        }
        
        // Check if the response is paginated (has results array)
        const hasResults = response.results && Array.isArray(response.results);
        const subcategoryData = hasResults ? response.results : (Array.isArray(response) ? response : []);
        
        console.log('Subcategories count in response:', subcategoryData.length);
        console.log('Subcategories with is_deleted=true:',
          subcategoryData.filter(c => c.is_deleted === true || c.is_deleted === 1 || c.is_deleted === '1').length);
          
        // Ensure is_deleted is properly converted to boolean
        const processedData = subcategoryData.map(subcategory => ({
          ...subcategory,
          is_deleted: subcategory.is_deleted === true ||
                     subcategory.is_deleted === 1 ||
                     subcategory.is_deleted === '1'
        }));
        
        console.log('Processed subcategories:', processedData.length);
        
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
    getSubcategory: builder.query({
      query: (id) => ({
        url: `/subcategory/${id}`,
        method: 'GET',
        params: { _t: Date.now() },
        cache: 'no-cache'
      }),
      providesTags: (result, error, id) => [{ type: 'Subcategories', id }],
    }),
    addSubcategory: builder.mutation({
      query: (subcategory) => {
        // Get the current user ID from localStorage
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        return {
          url: '/subcategory',
          method: 'POST',
          body: {
            ...subcategory,
            created_by: userId,
            updated_by: userId
          },
        };
      },
      invalidatesTags: ['Subcategories'],
    }),
    updateSubcategory: builder.mutation({
      query: ({ id, ...subcategory }) => {
        // Get the current user ID for updated_by
        const userId = localStorage.getItem('userId') || localStorage.getItem('employeeId');
        
        return {
          url: `/subcategory/${id}`,
          method: 'PUT',
          body: {
            ...subcategory,
            updated_by: userId
          },
        };
      },
      invalidatesTags: (result, error, { id }) => [
        { type: 'Subcategories', id },
        'Subcategories',
      ],
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('Subcategory update successful:', data);
        } catch (error) {
          console.error('Subcategory update failed:', error);
        }
      },
    }),
    deleteSubcategory: builder.mutation({
      query: (id) => ({
        url: `/subcategory/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Subcategories'],
    }),
  }),
});

export const {
  useGetSubcategoriesQuery,
  useGetSubcategoryQuery,
  useAddSubcategoryMutation,
  useUpdateSubcategoryMutation,
  useDeleteSubcategoryMutation,
} = subcategoryApi;