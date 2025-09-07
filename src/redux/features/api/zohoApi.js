// src/redux/api/zohoApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { auth } from '@/lib/auth';
import apiConfig from '@/lib/apiConfig';

// Use centralized API config so ports are consistent across app
const API_BASE = apiConfig.API_BASE;
const API_HOST = apiConfig.API_HOST;

// Enhanced base query with proper authentication
const baseQueryWithErrorHandling = fetchBaseQuery({
  baseUrl: API_BASE,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    // Get token from our auth utility; guard against errors
    try {
      const token = auth.getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    } catch (err) {
      console.warn('auth.getToken() failed in prepareHeaders', err);
    }

    // Only set JSON content-type when not already specified (e.g., FormData uploads)
    if (!headers.get('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    return headers;
  },
});

export const zohoApi = createApi({
  reducerPath: 'zohoApi',
  baseQuery: async (args, api, extraOptions) => {
    const result = await baseQueryWithErrorHandling(args, api, extraOptions);

    // Log any errors for debugging
    if (result.error) {
      console.error('❌ API Error:', result.error);
      console.error('❌ API Args:', args);
      console.error('❌ Full URL would be:', `${API_BASE}${args.url || args}`);
      
      // Handle authentication errors
      if (result.error.status === 401 || result.error.status === 403) {
        console.error('🔐 Authentication error, clearing auth and redirecting to login');
        
        // Clear authentication data
        auth.logout();
        
        // Force redirect to login page
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }
    
    return result;
  },
  // ⬇️ Add two tag types for controller-backed endpoints
  tagTypes: [
    'ZohoInvoices', 'ZohoInvoice',
    'ZohoPOs', 'ZohoPO',
    'ZohoBills', 'ZohoBill',
    'PurchaseOrders',
    'CRMInvoices', 'CRMPurchaseOrders',
    'OnlyInvoices',
    'SalesAuth',
    'SalesMembers'
  ],
  endpoints: (builder) => ({

    /* ===================== ZOHO (existing) ===================== */
    getInvoices: builder.query({
      query: ({ page = 1, per_page = 50, ...rest } = {}) => ({
        url: `/invoices`,
        params: { page, per_page, ...rest },
      }),
      transformResponse: (res) => ({
        list: res?.invoices || [],
        pageContext: res?.page_context || null,
        raw: res,
      }),
      providesTags: (result, error, args) => [
        { type: 'ZohoInvoices', id: JSON.stringify(args || {}) },
      ],
    }),

    getInvoiceById: builder.query({
      query: (id) => `/invoices/${id}`,
      transformResponse: (res) => {
        // Handle both direct invoice data and wrapped responses
        if (res?.success && res?.data) {
          return res.data; // Backend response: { success: true, data: {...} }
        }
        return res?.invoice || res?.data || res; // Fallback for other formats
      },
      providesTags: (r, e, id) => [{ type: 'ZohoInvoice', id }],
    }),

    getPurchaseOrders: builder.query({
      query: ({ page = 1, per_page = 50, ...rest } = {}) => ({
        url: `/purchaseorders`,
        params: { page, per_page, ...rest },
      }),
      transformResponse: (res) => ({
        list: res?.purchaseorders || [],
        pageContext: res?.page_context || null,
        raw: res,
      }),
      providesTags: (result, error, args) => [
        { type: 'ZohoPOs', id: JSON.stringify(args || {}) },
      ],
    }),

    getPurchaseOrderById: builder.query({
      query: (id) => `/purchaseorders/${id}`,
      transformResponse: (res) => {
        // Handle both direct purchase order data and wrapped responses
        if (res?.success && res?.data) {
          return res.data; // Backend response: { success: true, data: {...} }
        }
        return res?.purchaseorder || res; // Direct Zoho API response or fallback
      },
      providesTags: (r, e, id) => [{ type: 'ZohoPO', id }],
    }),

    getBills: builder.query({
      query: ({ page = 1, per_page = 50, ...rest } = {}) => ({
        url: `/bills`,
        params: { page, per_page, ...rest },
      }),
      transformResponse: (res) => ({
        list: res?.bills || [],
        pageContext: res?.page_context || null,
        raw: res,
      }),
      providesTags: (result, error, args) => [
        { type: 'ZohoBills', id: JSON.stringify(args || {}) },
      ],
    }),

    getBillById: builder.query({
      query: (id) => `/bills/${id}`,
      transformResponse: (res) => res?.bill || res,
      providesTags: (r, e, id) => [{ type: 'ZohoBill', id }],
    }),

    getPurchaseOrdersByRef: builder.query({
      query: (params = {}) => ({
        url: '/zoho-routes/purchaseorders/by-ref',
        params,
      }),
      providesTags: (result) =>
        result?.list
          ? [
            ...result.list.map((po) => ({ type: 'PurchaseOrders', id: po.purchaseorder_id })),
            { type: 'PurchaseOrders', id: 'LIST' },
          ]
          : [{ type: 'PurchaseOrders', id: 'LIST' }],
      keepUnusedDataFor: 30,
    }),

    getDashboard: builder.query({
      query: (params) => {
        const qs = new URLSearchParams(params || {}).toString();
        return `/dashboard${qs ? `?${qs}` : ''}`;
      },
      providesTags: ['Dashboard'],
    }),

    /* ===================== CRM (Node controllers) — NEW ===================== */
    // GET /api/invoices?search=&page=&limit=&personName=&from=&to=&month=
    getCrmInvoices: builder.query({
      query: ({ page = 1, limit = 25, ...rest } = {}) => ({
        url: `/invoices`,
        params: { page, limit, ...rest },
      }),
      // Normalize to a predictable shape for components
      transformResponse: (res, _meta, arg) => {
        try {
          const list = res?.data || res?.items || [];
          const pageNum = Number(res?.page ?? arg?.page ?? 1);
          const limitNum = Number(res?.limit ?? arg?.limit ?? 25);
          const totalNum = Number(res?.total ?? (Array.isArray(list) ? list.length : 0));
          const pagesNum = Number(res?.pages ?? (limitNum ? Math.ceil(totalNum / limitNum) : 0));
          return {
            list,
            meta: {
              page: pageNum,
              limit: limitNum,
              total: totalNum,
              pages: pagesNum,
            },
            raw: res,
          };
        } catch (e) {
          console.error('transformResponse(getCrmInvoices) failed:', e);
          return { list: [], meta: { page: 1, limit: 25, total: 0, pages: 0 }, raw: res };
        }
      },
      providesTags: (result, error, args) => [
        { type: 'CRMInvoices', id: JSON.stringify(args || {}) },
      ],
      keepUnusedDataFor: 0,
      forceRefetch: () => true,
    }),


    getOnlyInvoices: builder.query({
      query: (params) => ({
        url: '/invoices-only',
        params,
      }),
      transformResponse: (res, _meta, arg) => {
        try {
          // Backend returns: { data|items, pagination|page/limit/total }
          const list = res?.data || res?.items || [];
          const totalNum = Number(res?.total ?? res?.pagination?.total ?? (Array.isArray(list) ? list.length : 0));
          const pageNum = Number(res?.page ?? res?.pagination?.page ?? arg?.page ?? 1);
          const limitNum = Number(res?.limit ?? res?.pagination?.limit ?? arg?.limit ?? 25);
          const pagesNum = Number(res?.pages ?? (limitNum ? Math.ceil(totalNum / limitNum) : 0));
          
          return {
            data: list,
            total: totalNum,
            page: pageNum,
            limit: limitNum,
            pages: pagesNum,
            pagination: res?.pagination,
            raw: res,
          };
        } catch (e) {
          console.error('transformResponse(getOnlyInvoices) failed:', e);
          return { data: [], total: 0, page: 1, limit: 25, pages: 0, raw: res };
        }
      },
      providesTags: (result, error, args) => [
        'OnlyInvoices',
        { type: 'OnlyInvoices', id: JSON.stringify(args || {}) }
      ],
      keepUnusedDataFor: 30, // Cache for 30 seconds to allow smooth filtering
    }),
    getOnlyPiSummary: builder.query({
      query: (params) => ({
        url: '/pi-summary',
        params,
      }),
      transformResponse: (res, _meta, arg) => {
        try {
          // Backend returns: { filters, pagination, data: [...] }
          const list = res?.data || [];
          const totalNum = Number(res?.total ?? res?.pagination?.total ?? (Array.isArray(list) ? list.length : 0));
          const pageNum = Number(res?.page ?? res?.pagination?.page ?? arg?.page ?? 1);
          const limitNum = Number(res?.limit ?? res?.pagination?.limit ?? arg?.limit ?? 25);
          const pagesNum = Number(res?.pages ?? (limitNum ? Math.ceil(totalNum / limitNum) : 0));
          
          return {
            data: list,
            total: totalNum,
            page: pageNum,
            limit: limitNum,
            pages: pagesNum,
            filters: res?.filters,
            pagination: res?.pagination,
            raw: res,
          };
        } catch (e) {
          console.error('transformResponse(getOnlyPiSummary) failed:', e);
          return { data: [], total: 0, page: 1, limit: 25, pages: 0, raw: res };
        }
      },
      providesTags: ['OnlyInvoices'],
    }),


    // GET /api/purchaseorders?search=&page=&limit=&personName=&from=&to=&month=
    getCrmPurchaseOrders: builder.query({
      query: ({ page = 1, limit = 25, ...rest } = {}) => ({
        url: `/purchaseorders`,
        params: { page, limit, ...rest },
      }),
      transformResponse: (res, _meta, arg) => {
        try {
          const list = res?.items || res?.data || [];
          const pageNum = Number(res?.page ?? arg?.page ?? 1);
          const limitNum = Number(res?.limit ?? arg?.limit ?? 25);
          const totalNum = Number(res?.total ?? (Array.isArray(list) ? list.length : 0));
          const pagesNum = Number(res?.pages ?? (limitNum ? Math.ceil(totalNum / limitNum) : 0));
          return {
            list,
            meta: {
              page: pageNum,
              limit: limitNum,
              total: totalNum,
              pages: pagesNum,
            },
            raw: res,
          };
        } catch (e) {
          console.error('transformResponse(getCrmPurchaseOrders) failed:', e);
          return { list: [], meta: { page: 1, limit: 25, total: 0, pages: 0 }, raw: res };
        }
      },
      providesTags: (result, error, args) => [
        { type: 'CRMPurchaseOrders', id: JSON.stringify(args || {}) },
      ],
      keepUnusedDataFor: 60,
    }),


    getSalesMembers: builder.query({
      query: (params) => ({
        url: '/admin/sales-members',
        params,
      }),
      // Provide unique cache tags for different parameter combinations
      providesTags: (result, error, arg) => [
        'SalesMembers',
        { type: 'SalesMembers', id: `page-${arg?.page || 1}-limit-${arg?.limit || 10}-search-${arg?.search || ''}-sort-${arg?.sort || ''}` }
      ],
      // Reduce cache time for pagination to work properly
      keepUnusedDataFor: 10, // 10 seconds instead of default 60
    }),
    getSalesMemberById: builder.query({
      query: (id) => `/admin/sales-members/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'SalesMembers', id }],
    }),
    addSalesMember: builder.mutation({
      query: (body) => ({
        url: '/admin/sales-members',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SalesMembers'],
    }),
    updateSalesMember: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/sales-members/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'SalesMembers', id }, 'SalesMembers'],
    }),
    updateSalesMemberStatus: builder.mutation({
      query: ({ id, isActive }) => ({
        url: `/admin/sales-members/${id}/status`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'SalesMembers', id }, 'SalesMembers'],
    }),
    deleteSalesMember: builder.mutation({
      query: (id) => ({
        url: `/admin/sales-members/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SalesMembers'],
    }),


    /* ===================== Sales Auth (cookie-based) ===================== */
    loginSales: builder.mutation({
      query: ({ identifier, email, phone, password }) => ({
        url: '/sales/auth/login',
        method: 'POST',
        body: { identifier, email, phone, password },
        // cookies already included via baseQuery.credentials = 'include'
      }),
      // After login, refetch auth-dependent UI
      invalidatesTags: ['SalesAuth'],
    }),

    logoutSales: builder.mutation({
      query: () => ({
        url: '/sales/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['SalesAuth'],
    }),

    getSalesMe: builder.query({
      query: () => '/sales/auth/me',
      transformResponse: (res) => res?.user || null,
      providesTags: ['SalesAuth'],
      // If you want it to re-check occasionally, you can add: keepUnusedDataFor: 0
    }),



  }),
});

export const {
  // existing exports...
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useGetPurchaseOrdersQuery,
  useGetPurchaseOrderByIdQuery,
  useGetBillsQuery,
  useGetBillByIdQuery,
  useGetPurchaseOrdersByRefQuery,
  useGetDashboardQuery,


  // NEW controller-backed hooks
  useGetOnlyInvoicesQuery,
  useGetCrmInvoicesQuery,
  useLazyGetCrmInvoicesQuery,
  useGetCrmPurchaseOrdersQuery,
  useLazyGetCrmPurchaseOrdersQuery,
  useGetOnlyPiSummaryQuery,



  useGetSalesMembersQuery,
  useGetSalesMemberByIdQuery,
  useAddSalesMemberMutation,
  useUpdateSalesMemberMutation,
  useUpdateSalesMemberStatusMutation,
  useDeleteSalesMemberMutation,


  useLoginSalesMutation,
  useLogoutSalesMutation,
  useGetSalesMeQuery,


} = zohoApi;
