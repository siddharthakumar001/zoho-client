'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/auth';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      console.log('🔐 Performing logout...');
      
      // Clear all auth data
      auth.logout();
      
      // Also try to call backend logout
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/sales/auth/logout`, {
          method: 'POST',
          credentials: 'include'
        });
        console.log('Backend logout response:', response.status);
      } catch (error) {
        console.log('Logout API call failed, but continuing...', error);
      }
      
      // Force page reload to clear all state
      window.location.href = '/login';
    };

    performLogout();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Logging out...</p>
      </div>
    </div>
  );
}
