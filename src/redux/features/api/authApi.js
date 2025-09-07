// src/redux/api/authApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { auth } from '@/lib/auth';
import apiConfig from '@/lib/apiConfig';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: apiConfig.API_BASE,
    credentials: 'include',
    prepareHeaders: (headers) => {
      try {
        const token = auth.getToken();
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
      } catch (err) {
        console.warn('auth.getToken() failed in authApi prepareHeaders', err);
      }
      
      if (!headers.get('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return headers;
    },
  }),
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/users/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    register: builder.mutation({
      query: (userData) => ({
        url: '/users/register',
        method: 'POST',
        body: userData,
      }),
    }),
    logout: builder.query({
      query: (id) => `users/logout`,
    }),
    
  }),
});

export const { useLoginMutation, useRegisterMutation,useLazyLogoutQuery } = authApi;
