'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/auth';
import { useGetSalesMeQuery } from '@/redux/features/api/zohoApi';
import Loader from '@/components/custom/ui/Loader';

/**
 * ProtectedRoute component ensures that only authenticated users can access protected pages
 * Automatically redirects to login if user is not authenticated
 */
export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  
  // Check if current route should be protected
  const isPublicRoute = pathname === '/login' || pathname === '/signup' || pathname === '/signup-old' || pathname === '/' || pathname === '/test';
  
  // Get authentication status
  const isAuthenticated = auth.isAuthenticated();
  const token = auth.getToken();
  
  // Query user data if authenticated (this will validate the token with backend)
  const { data: currentUser, error, isLoading } = useGetSalesMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    console.log('🛡️ ProtectedRoute Check:', {
      pathname,
      isPublicRoute,
      isAuthenticated,
      hasToken: !!token,
      currentUser: !!currentUser,
      error: !!error
    });

    // If on public route, allow access
    if (isPublicRoute) {
      return;
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated || !token) {
      console.log('🛡️ Not authenticated, redirecting to login');
      router.replace('/login');
      return;
    }

    // If token is invalid (basic validation)
    if (!auth.isTokenValid(token)) {
      console.log('🛡️ Invalid token, clearing auth and redirecting to login');
      auth.logout();
      router.replace('/login');
      return;
    }

    // If API returned authentication error, clear auth and redirect
    if (error && (error.status === 401 || error.status === 403)) {
      console.log('🛡️ API authentication error, clearing auth and redirecting to login');
      auth.logout();
      router.replace('/login');
      return;
    }
  }, [pathname, isPublicRoute, isAuthenticated, token, currentUser, error, router]);

  // Show loader while checking authentication for protected routes
  if (!isPublicRoute && isAuthenticated && isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  // Render children if:
  // 1. Public route (always allow)
  // 2. Protected route with valid authentication
  if (isPublicRoute || (isAuthenticated && !error)) {
    return children;
  }

  // Show loader while redirecting for protected routes
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader />
    </div>
  );
}
