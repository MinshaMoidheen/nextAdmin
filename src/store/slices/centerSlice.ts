import { CENTER_URL } from "../../constants";
import { apiSlice } from "./apiSlice";

export const centerApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    createCenter: builder.mutation({
      query: (data) => ({
        url: CENTER_URL,
        method: "POST",
        body: data,
        credentials: 'include',
      }),
      invalidatesTags: ['Center'],
    }),

    getAllCenter: builder.query({
      query: ({ page = 1, limit = 10, centerName = '', centerCode = '' }) => ({
        url: CENTER_URL,
        method: "GET",
        params: {
          page,
          limit,
          centerName,
          centerCode,
        },
        credentials: 'include',
      }),
      providesTags: ['Center'],
    }),

    getCenterById: builder.query({
      query: (centerId) => ({
        url: `${CENTER_URL}/${centerId}`,
        method: "GET",
        credentials: 'include',
      }),
      providesTags: (result, error, id) => [{ type: 'Center', id }],
    }),

    updateCenter: builder.mutation({
      query: ({ centerId, body }) => ({
        url: `${CENTER_URL}/${centerId}`,
        method: "PATCH",
        body,
        credentials: 'include',
      }),
      invalidatesTags: ['Center'],
    }),

    deleteCenter: builder.mutation({
      query: (id) => ({
        url: `${CENTER_URL}/${id}`,
        method: "DELETE",
        credentials: 'include',
      }),
      invalidatesTags: ['Center'],
    }),
  }),
});

export const {
  useCreateCenterMutation,
  useDeleteCenterMutation,
  useGetAllCenterQuery,
  useGetCenterByIdQuery,
  useUpdateCenterMutation
} = centerApiSlice; 