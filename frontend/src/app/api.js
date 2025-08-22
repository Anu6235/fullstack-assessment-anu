
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'erpApi',
  baseQuery: fetchBaseQuery({
  baseUrl: 'http://127.0.0.1:8000/api/',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token'); // make sure you saved token after login
    if (token) {
      headers.set('Authorization', `Token ${token}`);
    }
    return headers;
  },
}),


  tagTypes: ['Products', 'Orders'],
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: () => 'products/',
      providesTags: ['Products'],
    }),
    addProduct: builder.mutation({
      query: (body) => ({ url: 'products/', method: 'POST', body }),
      invalidatesTags: ['Products'],
    }),
    editProduct: builder.mutation({
      query: ({ id, ...body }) => ({ url: `products/${id}/`, method: 'PUT', body }),
      invalidatesTags: ['Products'],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `products/${id}/`, method: 'DELETE' }),
      invalidatesTags: ['Products'],
    }),
    getOrders: builder.query({
      query: () => 'orders/',
      providesTags: ['Orders'],
    }),
    createOrder: builder.mutation({
      query: (body) => ({ url: 'orders/', method: 'POST', body }),
      invalidatesTags: ['Orders', 'Products'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useAddProductMutation,
  useEditProductMutation,
  useDeleteProductMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
} = api;
