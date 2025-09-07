/**
 * Enhanced API error handling utility
 * Handles authentication errors and provides consistent error messages
 */

import { auth } from '@/lib/auth';

/**
 * Handle API errors consistently across the application
 * @param {Object} error - The error object from RTK Query
 * @param {string} defaultMessage - Default message if error parsing fails
 * @returns {string} - User-friendly error message
 */
export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  console.error('🚨 API Error:', error);

  // Handle authentication errors
  if (error?.status === 401) {
    console.log('🚨 401 Unauthorized - clearing auth and redirecting');
    auth.logout();
    
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    
    return 'Your session has expired. Please log in again.';
  }

  if (error?.status === 403) {
    console.log('🚨 403 Forbidden - insufficient permissions');
    return 'You do not have permission to perform this action.';
  }

  // Handle network errors
  if (error?.status === 'FETCH_ERROR' || error?.name === 'NetworkError') {
    return 'Network error. Please check your internet connection and try again.';
  }

  // Handle timeout errors
  if (error?.status === 'TIMEOUT_ERROR') {
    return 'Request timed out. Please try again.';
  }

  // Handle server errors
  if (error?.status >= 500) {
    return 'Server error. Please try again later.';
  }

  // Extract error message from various possible formats
  if (error?.data?.message) {
    return error.data.message;
  }

  if (error?.data?.error) {
    return error.data.error;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.error) {
    return error.error;
  }

  if (typeof error === 'string') {
    return error;
  }

  // Handle validation errors
  if (error?.data?.errors && Array.isArray(error.data.errors)) {
    return error.data.errors.map(err => err.message || err).join(', ');
  }

  return defaultMessage;
};

/**
 * Check if error is an authentication error
 * @param {Object} error - The error object
 * @returns {boolean} - True if it's an authentication error
 */
export const isAuthError = (error) => {
  return error?.status === 401 || error?.status === 403;
};

/**
 * Check if error is a network error
 * @param {Object} error - The error object
 * @returns {boolean} - True if it's a network error
 */
export const isNetworkError = (error) => {
  return error?.status === 'FETCH_ERROR' || 
         error?.name === 'NetworkError' || 
         error?.code === 'NETWORK_ERROR';
};

/**
 * Check if error is a server error
 * @param {Object} error - The error object
 * @returns {boolean} - True if it's a server error
 */
export const isServerError = (error) => {
  return error?.status >= 500;
};
