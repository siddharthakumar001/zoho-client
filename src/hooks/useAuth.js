// hooks/useAuth.js
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/auth';
import { useGetSalesMeQuery } from '@/redux/features/api/zohoApi';

export const useAuth = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Get current user data from API
  const { data: currentUser, error, isLoading, refetch } = useGetSalesMeQuery(undefined, {
    skip: !auth.isAuthenticated(),
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    const initializeAuth = () => {
      const token = auth.getToken();
      const isAuthPage = pathname === '/login' || pathname === '/signup';

      // If we have a token, let the API call validate it
      // Don't redirect automatically - let the middleware and API handle it
      if (token && !auth.isTokenValid(token)) {
        // Only clear invalid tokens (expired JWTs)
        console.log('🔐 Clearing invalid/expired token');
        auth.logout();
      }

      setIsInitialized(true);
    };

    initializeAuth();
  }, [pathname, router]);

  // Handle API errors (like token expiration)
  useEffect(() => {
    if (error) {
      // If unauthorized, clear auth and redirect to login
      if (error.status === 401 || error.status === 403) {
        auth.logout();
        router.replace('/login');
      }
    }
  }, [error, router]);

  const login = (token, user) => {
    if (token) {
      auth.setToken(token);
    }
    if (user) {
      auth.setUser(user);
    }
    
    // Use setTimeout to allow the auth state to update before refetching
    setTimeout(() => {
      if (auth.isAuthenticated()) {
        refetch().catch(err => {
          console.warn('🔐 Refetch failed after login:', err);
        });
      }
    }, 100);
    
    // Redirect to dashboard
    router.replace('/dashboard');
  };

  const logout = () => {
    console.log('🔐 Logout called');
    auth.logout();
    
    // Force page reload to clear all state and redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return {
    isAuthenticated: auth.isAuthenticated(),
    isInitialized,
    currentUser,
    isLoading,
    login,
    logout,
    refetch
  };
};
