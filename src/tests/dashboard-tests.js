/**
 * Comprehensive Test Suite for Tech4Logic Dashboard
 * Tests all major functionality with the backend at localhost:3001
 */

// Test Configuration
import apiConfig from '@/lib/apiConfig';

const CONFIG = {
  API_BASE: apiConfig.API_BASE,
  ADMIN_CREDENTIALS: {
    email: 'admin@gmail.com',
    password: 'Admin@123'
  },
  TEST_TIMEOUT: 10000
};

class DashboardTester {
  constructor() {
    this.authToken = null;
    this.testResults = [];
  }

  // Helper method to make authenticated requests
  async makeRequest(endpoint, options = {}) {
    const url = `${CONFIG.API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.authToken) {
      headers.Authorization = `Bearer ${this.authToken}`;
    }

    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers
    });

    const data = await response.json();
    return { response, data };
  }

  // Log test results
  logTest(testName, passed, message = '', data = null) {
    const result = {
      test: testName,
      passed,
      message,
      timestamp: new Date().toISOString(),
      data: data ? JSON.stringify(data, null, 2) : null
    };
    
    this.testResults.push(result);
    
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status}: ${testName}`);
    if (message) console.log(`   ${message}`);
    if (data && !passed) console.log('   Data:', data);
  }

  // Test 1: Server Health Check
  async testServerHealth() {
    try {
      const response = await fetch(`${apiConfig.API_HOST}/health`);
      const data = await response.json();
      
      const passed = response.ok && data.status === 'OK';
      this.logTest(
        'Server Health Check',
        passed,
        passed ? 'Server is running correctly' : 'Server health check failed',
        data
      );
      return passed;
    } catch (error) {
      this.logTest('Server Health Check', false, `Connection failed: ${error.message}`);
      return false;
    }
  }

  // Test 2: Authentication
  async testAuthentication() {
    try {
      const { response, data } = await this.makeRequest('/sales/auth/login', {
        method: 'POST',
        body: JSON.stringify(CONFIG.ADMIN_CREDENTIALS)
      });

      if (response.ok && data.success) {
        // Extract token from response or use cookie-based auth
        this.authToken = data.token || 'cookie-based';
        this.logTest(
          'Authentication',
          true,
          'Successfully logged in as admin',
          { user: data.user }
        );
        return true;
      } else {
        this.logTest(
          'Authentication',
          false,
          `Login failed: ${data.message}`,
          data
        );
        return false;
      }
    } catch (error) {
      this.logTest('Authentication', false, `Auth request failed: ${error.message}`);
      return false;
    }
  }

  // Test 3: Get Current User Info
  async testGetCurrentUser() {
    try {
      const { response, data } = await this.makeRequest('/sales/auth/me');

      const passed = response.ok && data.success;
      this.logTest(
        'Get Current User',
        passed,
        passed ? `User: ${data.user?.email} (${data.user?.role})` : 'Failed to get user info',
        data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Current User', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 4: Get Sales Members
  async testGetSalesMembers() {
    try {
      const { response, data } = await this.makeRequest('/admin/sales-members?page=1&limit=100');

      const passed = response.ok && data.success && Array.isArray(data.data);
      const memberCount = data.data?.length || 0;
      
      this.logTest(
        'Get Sales Members',
        passed,
        passed ? `Found ${memberCount} sales members` : 'Failed to get sales members',
        passed ? { count: memberCount, members: data.data?.map(m => ({ id: m._id, name: m.name, email: m.email })) } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Sales Members', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 5: Get Invoices
  async testGetInvoices() {
    try {
      const { response, data } = await this.makeRequest('/invoices?page=1&limit=10&date=2025-07-01');

      const passed = response.ok && data.success && Array.isArray(data.data);
      const invoiceCount = data.data?.length || 0;
      const totalInvoices = data.total || 0;
      
      this.logTest(
        'Get Invoices',
        passed,
        passed ? `Retrieved ${invoiceCount} invoices (${totalInvoices} total)` : 'Failed to get invoices',
        passed ? { 
          count: invoiceCount, 
          total: totalInvoices,
          sampleInvoice: data.data?.[0] ? {
            id: data.data[0]._id,
            invoice_number: data.data[0].invoice_number,
            customer_name: data.data[0].customer_name,
            total: data.data[0].total
          } : null
        } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Invoices', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 6: Get Invoices with Salesperson Filter
  async testGetInvoicesWithFilter() {
    try {
      const { response, data } = await this.makeRequest('/invoices?page=1&limit=10&personName=Admin&date=2025-07-01');

      const passed = response.ok && data.success;
      const invoiceCount = data.data?.length || 0;
      
      this.logTest(
        'Get Invoices with Filter',
        passed,
        passed ? `Retrieved ${invoiceCount} invoices for Admin` : 'Failed to get filtered invoices',
        passed ? { count: invoiceCount, filter: 'Admin' } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Invoices with Filter', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 7: Get Purchase Orders
  async testGetPurchaseOrders() {
    try {
      const { response, data } = await this.makeRequest('/purchaseorders?page=1&limit=10&date=2025-07-01');

      const passed = response.ok && data.success && Array.isArray(data.data);
      const poCount = data.data?.length || 0;
      const totalPOs = data.total || 0;
      
      this.logTest(
        'Get Purchase Orders',
        passed,
        passed ? `Retrieved ${poCount} purchase orders (${totalPOs} total)` : 'Failed to get purchase orders',
        passed ? { 
          count: poCount, 
          total: totalPOs,
          samplePO: data.data?.[0] ? {
            id: data.data[0]._id,
            purchaseorder_number: data.data[0].purchaseorder_number,
            vendor_name: data.data[0].vendor_name,
            total: data.data[0].total
          } : null
        } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Purchase Orders', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 8: Get Specific Invoice
  async testGetSpecificInvoice() {
    try {
      // First get a list of invoices to get an ID
      const { data: listData } = await this.makeRequest('/invoices?page=1&limit=1');
      
      if (!listData.success || !listData.data?.length) {
        this.logTest('Get Specific Invoice', false, 'No invoices available to test with');
        return false;
      }

      const invoiceId = listData.data[0]._id;
      const { response, data } = await this.makeRequest(`/invoices/${invoiceId}`);

      const passed = response.ok && data.success;
      
      this.logTest(
        'Get Specific Invoice',
        passed,
        passed ? `Retrieved invoice ${data.data?.invoice_number}` : 'Failed to get specific invoice',
        passed ? {
          id: data.data?._id,
          invoice_number: data.data?.invoice_number,
          customer: data.data?.customer_name
        } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Specific Invoice', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 9: Get Dashboard Summary
  async testGetDashboardSummary() {
    try {
      const { response, data } = await this.makeRequest('/dashboard/summary');

      const passed = response.ok && data.success;
      
      this.logTest(
        'Get Dashboard Summary',
        passed,
        passed ? 'Dashboard summary retrieved successfully' : 'Failed to get dashboard summary',
        passed ? {
          totalInvoices: data.data?.totalInvoices,
          totalPurchaseOrders: data.data?.totalPurchaseOrders,
          totalInvoiceValue: data.data?.totalInvoiceValue,
          totalPOValue: data.data?.totalPOValue
        } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Get Dashboard Summary', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 10: Search Functionality
  async testSearchFunctionality() {
    try {
      const { response, data } = await this.makeRequest('/invoices?page=1&limit=10&search=INV&date=2025-07-01');

      const passed = response.ok && data.success;
      const resultCount = data.data?.length || 0;
      
      this.logTest(
        'Search Functionality',
        passed,
        passed ? `Search returned ${resultCount} results for "INV"` : 'Search functionality failed',
        passed ? { query: 'INV', results: resultCount } : data
      );
      return passed;
    } catch (error) {
      this.logTest('Search Functionality', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 11: Pagination
  async testPagination() {
    try {
      const { response: response1, data: data1 } = await this.makeRequest('/invoices?page=1&limit=5&date=2025-07-01');
      const { response: response2, data: data2 } = await this.makeRequest('/invoices?page=2&limit=5&date=2025-07-01');

      const passed = response1.ok && response2.ok && data1.success && data2.success;
      
      this.logTest(
        'Pagination',
        passed,
        passed ? `Page 1: ${data1.data?.length} items, Page 2: ${data2.data?.length} items` : 'Pagination failed',
        passed ? {
          page1Count: data1.data?.length,
          page2Count: data2.data?.length,
          totalPages: data1.pages
        } : { data1, data2 }
      );
      return passed;
    } catch (error) {
      this.logTest('Pagination', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Test 12: Logout
  async testLogout() {
    try {
      const { response, data } = await this.makeRequest('/sales/auth/logout', {
        method: 'POST'
      });

      const passed = response.ok && data.success;
      
      this.logTest(
        'Logout',
        passed,
        passed ? 'Successfully logged out' : 'Logout failed',
        data
      );
      
      // Clear auth token
      this.authToken = null;
      return passed;
    } catch (error) {
      this.logTest('Logout', false, `Request failed: ${error.message}`);
      return false;
    }
  }

  // Run all tests
  async runAllTests() {
    console.log('🚀 Starting Comprehensive Dashboard Tests...\n');
    
    const tests = [
      () => this.testServerHealth(),
      () => this.testAuthentication(),
      () => this.testGetCurrentUser(),
      () => this.testGetSalesMembers(),
      () => this.testGetInvoices(),
      () => this.testGetInvoicesWithFilter(),
      () => this.testGetPurchaseOrders(),
      () => this.testGetSpecificInvoice(),
      () => this.testGetDashboardSummary(),
      () => this.testSearchFunctionality(),
      () => this.testPagination(),
      () => this.testLogout()
    ];

    let passedCount = 0;
    
    for (const test of tests) {
      try {
        const result = await test();
        if (result) passedCount++;
        
        // Add delay between tests
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Test execution error:', error);
      }
    }

    // Print summary
    console.log('\n📊 Test Summary');
    console.log('='.repeat(50));
    console.log(`Total Tests: ${tests.length}`);
    console.log(`Passed: ${passedCount}`);
    console.log(`Failed: ${tests.length - passedCount}`);
    console.log(`Success Rate: ${((passedCount / tests.length) * 100).toFixed(1)}%`);
    
    if (passedCount === tests.length) {
      console.log('\n🎉 All tests passed! Backend integration is working correctly.');
    } else {
      console.log('\n⚠️  Some tests failed. Check the details above.');
    }

    return {
      totalTests: tests.length,
      passed: passedCount,
      failed: tests.length - passedCount,
      successRate: (passedCount / tests.length) * 100,
      results: this.testResults
    };
  }
}

// Export for use in browser console or test runner
if (typeof window !== 'undefined') {
  window.DashboardTester = DashboardTester;
  window.runDashboardTests = async () => {
    const tester = new DashboardTester();
    return await tester.runAllTests();
  };
}

// Export for Node.js environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DashboardTester };
}

// Auto-run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  (async () => {
    const tester = new DashboardTester();
    await tester.runAllTests();
  })();
}
