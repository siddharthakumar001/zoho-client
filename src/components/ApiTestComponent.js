'use client';

import { useState } from 'react';
import { useGetOnlyInvoicesQuery } from '@/redux/features/api/zohoApi';
import apiConfig from '@/lib/apiConfig';

export default function ApiTestComponent() {
  const [testResult, setTestResult] = useState(null);
  
  // Test RTK Query
  const { 
    data: invoicesData, 
    error: invoicesError, 
    isLoading: invoicesLoading,
    refetch: refetchInvoices 
  } = useGetOnlyInvoicesQuery({
    page: 1,
    limit: 5
  });

  const testDirectFetch = async () => {
    setTestResult({ loading: true });
    try {
      const apiBase = apiConfig.API_BASE;
      const url = `${apiBase}/invoices-only?page=1&limit=5`;
      
      console.log('🧪 Testing direct fetch to:', url);
      
      const response = await fetch(url, {
        credentials: 'include'
      });
      
      const data = await response.json();
      
      setTestResult({
        loading: false,
        success: response.ok,
        status: response.status,
        url: url,
        data: data
      });
    } catch (error) {
      setTestResult({
        loading: false,
        success: false,
        error: error.message,
        url: `${process.env.NEXT_PUBLIC_API_URL}/invoices-only`
      });
    }
  };

  return (
    <div className="p-4 border rounded-lg space-y-4">
      <h3 className="font-bold text-lg">API Configuration Test</h3>
      
      {/* Environment Variables */}
      <div className="bg-gray-100 p-3 rounded">
        <h4 className="font-semibold">Environment Variables:</h4>
        <pre className="text-sm">
          NEXT_PUBLIC_API_URL: {process.env.NEXT_PUBLIC_API_URL || 'undefined'}
        </pre>
      </div>

      {/* RTK Query Test */}
      <div className="bg-blue-50 p-3 rounded">
        <h4 className="font-semibold">RTK Query Test (useGetOnlyInvoicesQuery):</h4>
        <div className="text-sm space-y-1">
          <p>Loading: {invoicesLoading ? 'Yes' : 'No'}</p>
          <p>Error: {invoicesError ? JSON.stringify(invoicesError) : 'None'}</p>
          <p>Data: {invoicesData ? `${JSON.stringify(invoicesData).substring(0, 100)}...` : 'None'}</p>
        </div>
        <button 
          onClick={() => refetchInvoices()} 
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm"
        >
          Refetch with RTK Query
        </button>
      </div>

      {/* Direct Fetch Test */}
      <div className="bg-green-50 p-3 rounded">
        <h4 className="font-semibold">Direct Fetch Test:</h4>
        <button 
          onClick={testDirectFetch} 
          className="mb-2 px-3 py-1 bg-green-500 text-white rounded text-sm"
          disabled={testResult?.loading}
        >
          {testResult?.loading ? 'Testing...' : 'Test Direct Fetch'}
        </button>
        {testResult && !testResult.loading && (
          <div className="text-sm space-y-1">
            <p>Success: {testResult.success ? 'Yes' : 'No'}</p>
            <p>Status: {testResult.status}</p>
            <p>URL: {testResult.url}</p>
            <p>Error: {testResult.error || 'None'}</p>
            <p>Data: {testResult.data ? `${JSON.stringify(testResult.data).substring(0, 100)}...` : 'None'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
