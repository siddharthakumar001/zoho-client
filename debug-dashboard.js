#!/usr/bin/env node

/**
 * Dashboard Sales Report Debug Script
 * 
 * This script helps diagnose issues with the "Sales Report — All" section
 * by testing the API endpoints and authentication flow.
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Dashboard Sales Report Debug');
console.log('================================');

// Check if the dashboard component exists and has the right structure
const dashboardPath = path.join(__dirname, 'src/app/dashboard/components/Dashboard.js');
const apiPath = path.join(__dirname, 'src/redux/features/api/zohoApi.js');

console.log('\n1. File Structure Check:');
console.log('✅ Dashboard component:', fs.existsSync(dashboardPath) ? 'EXISTS' : '❌ MISSING');
console.log('✅ API definition:', fs.existsSync(apiPath) ? 'EXISTS' : '❌ MISSING');

// Check for key patterns in the dashboard
if (fs.existsSync(dashboardPath)) {
    const dashboardContent = fs.readFileSync(dashboardPath, 'utf8');
    
    console.log('\n2. Dashboard Component Analysis:');
    console.log('✅ Sales Report section:', dashboardContent.includes('Sales Report —') ? 'FOUND' : '❌ MISSING');
    console.log('✅ useGetCrmInvoicesQuery:', dashboardContent.includes('useGetCrmInvoicesQuery') ? 'FOUND' : '❌ MISSING');
    console.log('✅ piSummary usage:', dashboardContent.includes('piSummary') ? 'FOUND' : '❌ MISSING');
    console.log('✅ Authentication check:', dashboardContent.includes('isAuthenticated') ? 'FOUND' : '❌ MISSING');
    console.log('✅ Error handling:', dashboardContent.includes('invError') ? 'FOUND' : '❌ MISSING');
}

// Check API configuration
if (fs.existsSync(apiPath)) {
    const apiContent = fs.readFileSync(apiPath, 'utf8');
    
    console.log('\n3. API Configuration Analysis:');
    console.log('✅ getCrmInvoices endpoint:', apiContent.includes('getCrmInvoices') ? 'FOUND' : '❌ MISSING');
    console.log('✅ Authentication headers:', apiContent.includes('Authorization') ? 'FOUND' : '❌ MISSING');
    console.log('✅ Error handling:', apiContent.includes('401') ? 'FOUND' : '❌ MISSING');
}

console.log('\n4. Expected Data Flow:');
console.log('   User authenticated → useGetCrmInvoicesQuery called');
console.log('   → API request to /api/invoices with auth headers');
console.log('   → Backend returns data with piSummary or invoice list');
console.log('   → Dashboard displays data in Sales Report section');

console.log('\n5. Common Issues & Solutions:');
console.log('   ❌ No authentication token:');
console.log('      → User needs to login via /login page');
console.log('      → Check localStorage/cookies for accessTokenSales');
console.log('   ❌ API returns 401/403:');
console.log('      → Token expired, redirect to login');
console.log('      → Check backend authentication middleware');
console.log('   ❌ API returns empty data:');
console.log('      → Check if backend has invoice data');
console.log('      → Verify query parameters (date, personName, etc.)');
console.log('   ❌ Frontend shows "No invoices found":');
console.log('      → API successful but empty response');
console.log('      → Check fallback piSummary generation');

console.log('\n6. Debug Steps:');
console.log('   1. Open browser dev tools');
console.log('   2. Go to Application > Storage > Local Storage');
console.log('   3. Check for "accessTokenSales" token');
console.log('   4. Go to Network tab');
console.log('   5. Refresh dashboard page');
console.log('   6. Look for /api/invoices request');
console.log('   7. Check request headers (Authorization: Bearer ...)');
console.log('   8. Check response status and data');

console.log('\n7. Manual Test Commands:');
console.log('   # Test API without auth (should return 401):');
console.log('   curl "http://localhost:3001/api/invoices?limit=5"');
console.log('   ');
console.log('   # Test API with auth (replace TOKEN):');
console.log('   curl -H "Authorization: Bearer TOKEN" "http://localhost:3001/api/invoices?limit=5"');

console.log('\n✅ Debug script complete. Check the issues above and test manually.');
