// middleware.js
import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Get token from cookies (which is set by our auth system)
  const token = request.cookies.get('accessTokenSales')?.value || null;

  // Enhanced debugging
  const allCookies = request.cookies.getAll();
  console.log("🔍 Middleware Debug:", {
    pathname,
    hasToken: !!token,
    token: token ? token.substring(0, 20) + '...' : 'null',
    cookieCount: allCookies.length,
    allCookieNames: allCookies.map(c => c.name),
  });

  // Define auth-related pages and public pages
  const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/signup-old';
  const isPublicPage = pathname === '/' || pathname === '/test' || pathname === '/logout';

  // Allow public pages without authentication
  if (isPublicPage) {
    console.log('🔍 Public page access allowed:', pathname);
    return NextResponse.next();
  }

  // If not logged in: redirect to login unless already on auth page
  if (!token) {
    if (isAuthPage) {
      console.log('🔍 No token but on auth page, allowing access:', pathname);
      return NextResponse.next();
    }
    console.log('🔍 No token, redirecting to login from:', pathname);
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Basic token validation (check if it's a properly formatted JWT)
  try {
    if (token && token.includes('.')) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      // If token is expired, redirect to login
      if (payload.exp && payload.exp < currentTime) {
        console.log('🔍 Token expired, redirecting to login');
        const response = NextResponse.redirect(new URL('/login', request.url));
        // Clear the expired token cookie
        response.cookies.delete('accessTokenSales');
        return response;
      }
    }
  } catch (error) {
    console.log('🔍 Token validation error (non-JWT token):', error.message);
    // If it's not a JWT, let it pass - backend will validate
  }

  // If logged in and has valid token: redirect away from auth pages to dashboard
  if (token && isAuthPage) {
    console.log('🔍 Has valid token on auth page, redirecting to dashboard');
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Logged in & accessing protected page -> allow
  console.log('🔍 Authenticated access allowed:', pathname);
  return NextResponse.next();
}

export const config = {
  // Skip Next internals, API routes, and static assets
  matcher: ['/((?!_next|favicon.ico|api|assets|png|svg|jpg|jpeg|gif|webp|ico).*)'],
};
