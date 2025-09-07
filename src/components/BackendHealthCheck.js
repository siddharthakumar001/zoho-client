'use client';

import { useState, useEffect } from 'react';
import apiConfig from '@/lib/apiConfig';

export default function BackendHealthCheck() {
  const [status, setStatus] = useState({ loading: true, healthy: false, error: null });

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch(`${apiConfig.API_HOST}/health`);
        const data = await response.json();
        
        if (response.ok && data.status === 'OK') {
          setStatus({ loading: false, healthy: true, error: null });
        } else {
          setStatus({ loading: false, healthy: false, error: 'Backend returned error' });
        }
      } catch (error) {
        setStatus({ loading: false, healthy: false, error: error.message });
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000); // Check every 10 seconds
    
    return () => clearInterval(interval);
  }, []);

  if (status.loading) {
    return (
      <div className="flex items-center gap-2 text-gray-600">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
        Checking backend...
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${status.healthy ? 'text-green-600' : 'text-red-600'}`}>
      <div className={`w-3 h-3 rounded-full ${status.healthy ? 'bg-green-500' : 'bg-red-500'}`}></div>
      <span className="text-sm">
        Backend: {status.healthy ? 'Healthy' : `Error - ${status.error}`}
      </span>
    </div>
  );
}
