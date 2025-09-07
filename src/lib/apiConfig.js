// src/lib/apiConfig.js
// Centralized API configuration (selects ports for local vs production)

const envUrl = process.env.NEXT_PUBLIC_API_URL;
const isProd = process.env.NODE_ENV === 'production';

// Defaults: local -> 3001, production -> 5000
const defaultLocal = 'http://localhost:3001/api';
const defaultProd = 'http://localhost:5000/api';

export const API_BASE = (envUrl && envUrl.trim()) || (isProd ? defaultProd : defaultLocal);
// Host without the /api suffix (useful for health endpoints and services expecting host only)
export const API_HOST = API_BASE.replace(/\/api\/?$/i, '').replace(/\/$/, '');

// Uploads endpoint base (can be overridden with NEXT_PUBLIC_API_URL_UPLOADS)
export const API_UPLOADS_BASE = (process.env.NEXT_PUBLIC_API_URL_UPLOADS && process.env.NEXT_PUBLIC_API_URL_UPLOADS.trim()) || `${API_BASE.replace(/\/$/, '')}/uploads`;

export default { API_BASE, API_HOST, API_UPLOADS_BASE };
