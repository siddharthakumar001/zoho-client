import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { auth } from '@/lib/auth';
import apiConfig from '@/lib/apiConfig';

// Keep Razorpay endpoints consistent with main API base (no trailing /api when needed)
const BASE_URL = (process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')) || apiConfig.API_HOST || 'http://localhost:3001';

export const razorpayApi = createApi({
  reducerPath: 'razorpayApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${BASE_URL}/payment`,
    credentials: 'include',
    prepareHeaders: (headers) => {
      const token = auth.getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    createRazorpayOrder: builder.mutation({
      query: (data) => ({
        url: '/create-order-secure',
        method: 'POST',
        body: data,
      }),
    }),
    verifyRazorpayPayment: builder.mutation({
      query: (paymentDetails) => ({
        url: '/verify',
        method: 'POST',
        body: paymentDetails,
      }),
    }),
  }),
});

export const {
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
} = razorpayApi;
