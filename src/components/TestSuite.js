'use client';

import { useState } from 'react';
import apiConfig from '@/lib/apiConfig';

const API_BASE = apiConfig.API_BASE;
const ADMIN_CREDENTIALS = {
  email: 'admin@gmail.com',
  password: 'Admin@123'
};

export default function TestSuite() {
  const [tests, setTests] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [authToken, setAuthToken] = useState(null);

  const addTestResult = (testName, passed, message = '', data = null) => {
    const result = {
      id: Date.now() + Math.random(),
      test: testName,
      passed,
      message,
      timestamp: new Date().toISOString(),
      data
    };
    
    setTests(prev => [...prev, result]);
  };

  const makeRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers
    });

    const data = await response.json();
    return { response, data };
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setTests([]);
    let currentAuthToken = null;

    try {
      // Test 1: Server Health
      try {
        const response = await fetch(`${apiConfig.API_HOST}/health`);
        const data = await response.json();
        const passed = response.ok && data.status === 'OK';
        addTestResult('Server Health Check', passed, passed ? 'Server is running' : 'Server not responding', data);
      } catch (error) {
        addTestResult('Server Health Check', false, `Connection failed: ${error.message}`);
      }

      // Test 2: Authentication
      try {
        const { response, data } = await makeRequest('/sales/auth/login', {
          method: 'POST',
          body: JSON.stringify(ADMIN_CREDENTIALS)
        });

        if (response.ok && data.success) {
          currentAuthToken = data.token || 'cookie-based';
          setAuthToken(currentAuthToken);
          addTestResult('Authentication', true, `Logged in as ${data.user?.email}`, { user: data.user });
        } else {
          addTestResult('Authentication', false, `Login failed: ${data.message}`, data);
        }
      } catch (error) {
        addTestResult('Authentication', false, `Auth request failed: ${error.message}`);
      }

      // Only continue if authenticated
      if (!currentAuthToken) {
        addTestResult('Test Suite', false, 'Authentication failed - stopping tests');
        setIsRunning(false);
        return;
      }

      // Test 3: Get Current User
      try {
        const { response, data } = await makeRequest('/sales/auth/me');
        const passed = response.ok && data.success;
        addTestResult('Get Current User', passed, passed ? `User: ${data.user?.email}` : 'Failed to get user', data);
      } catch (error) {
        addTestResult('Get Current User', false, `Request failed: ${error.message}`);
      }

      // Test 4: Get Sales Members
      try {
        const { response, data } = await makeRequest('/admin/sales-members?page=1&limit=100');
        const passed = response.ok && data.success;
        const count = data.data?.length || 0;
        addTestResult('Get Sales Members', passed, passed ? `Found ${count} members` : 'Failed', data);
      } catch (error) {
        addTestResult('Get Sales Members', false, `Request failed: ${error.message}`);
      }

      // Test 5: Get Invoices
      try {
        const { response, data } = await makeRequest('/invoices?page=1&limit=10&date=2025-07-01');
        const passed = response.ok && data.success;
        const count = data.data?.length || 0;
        const total = data.total || 0;
        addTestResult('Get Invoices', passed, passed ? `Retrieved ${count}/${total} invoices` : 'Failed', { count, total });
      } catch (error) {
        addTestResult('Get Invoices', false, `Request failed: ${error.message}`);
      }

      // Test 6: Get Purchase Orders
      try {
        const { response, data } = await makeRequest('/purchaseorders?page=1&limit=10&date=2025-07-01');
        const passed = response.ok && data.success;
        const count = data.data?.length || 0;
        const total = data.total || 0;
        addTestResult('Get Purchase Orders', passed, passed ? `Retrieved ${count}/${total} POs` : 'Failed', { count, total });
      } catch (error) {
        addTestResult('Get Purchase Orders', false, `Request failed: ${error.message}`);
      }

      // Test 7: Search Functionality
      try {
        const { response, data } = await makeRequest('/invoices?page=1&limit=10&search=INV&date=2025-07-01');
        const passed = response.ok && data.success;
        const count = data.data?.length || 0;
        addTestResult('Search Functionality', passed, passed ? `Search returned ${count} results` : 'Failed', { query: 'INV', count });
      } catch (error) {
        addTestResult('Search Functionality', false, `Request failed: ${error.message}`);
      }

      // Test 8: Dashboard Summary
      try {
        const { response, data } = await makeRequest('/dashboard/summary');
        const passed = response.ok && data.success;
        addTestResult('Dashboard Summary', passed, passed ? 'Summary retrieved' : 'Failed', data);
      } catch (error) {
        addTestResult('Dashboard Summary', false, `Request failed: ${error.message}`);
      }

    } catch (error) {
      addTestResult('Test Suite', false, `Unexpected error: ${error.message}`);
    }

    setIsRunning(false);
  };

  const clearTests = () => {
    setTests([]);
  };

  const passedCount = tests.filter(t => t.passed).length;
  const failedCount = tests.filter(t => !t.passed).length;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Test Suite</h1>
        <p className="text-gray-600">Comprehensive tests for Tech4Logic Dashboard API integration</p>
      </div>

      <div className="mb-6 flex gap-4">
        <button
          onClick={runAllTests}
          disabled={isRunning}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </button>
        
        <button
          onClick={clearTests}
          disabled={isRunning}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-400"
        >
          Clear Results
        </button>
      </div>

      {tests.length > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Summary</h3>
          <div className="grid grid-cols-4 gap-4 text-sm">
            <div>Total: <span className="font-mono">{tests.length}</span></div>
            <div className="text-green-600">Passed: <span className="font-mono">{passedCount}</span></div>
            <div className="text-red-600">Failed: <span className="font-mono">{failedCount}</span></div>
            <div>Success Rate: <span className="font-mono">{tests.length > 0 ? ((passedCount / tests.length) * 100).toFixed(1) : 0}%</span></div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {tests.map((test) => (
          <div
            key={test.id}
            className={`p-4 rounded-lg border-l-4 ${
              test.passed 
                ? 'bg-green-50 border-green-500' 
                : 'bg-red-50 border-red-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`text-lg ${test.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {test.passed ? '✅' : '❌'}
                </span>
                <h4 className="font-semibold text-gray-900">{test.test}</h4>
              </div>
              <span className="text-xs text-gray-500">
                {new Date(test.timestamp).toLocaleTimeString()}
              </span>
            </div>
            
            {test.message && (
              <p className="mt-2 text-sm text-gray-700">{test.message}</p>
            )}
            
            {test.data && (
              <details className="mt-2">
                <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                  Show Details
                </summary>
                <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-auto max-h-48">
                  {JSON.stringify(test.data, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
      </div>

      {isRunning && (
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-3 text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            Running tests...
          </div>
        </div>
      )}
    </div>
  );
}
