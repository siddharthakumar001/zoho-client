'use client';

import { useAuth } from '@/hooks/useAuth';
import Loader from '@/components/custom/ui/Loader';

export default function AuthProvider({ children }) {
  const { isInitialized } = useAuth();
  
  // Show loader while auth is initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }
  
  // Let middleware handle route protection
  // Just provide auth context to children
  return children;
}
