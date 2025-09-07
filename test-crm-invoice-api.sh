#!/bin/bash

echo "🔍 Testing CRM Invoice Endpoint"
echo "================================"

# Test the exact endpoint the dashboard uses
echo "Testing /api/invoices endpoint with basic parameters..."

# First test without auth to see the error
echo -e "\n1. Testing without authentication:"
curl -s "http://localhost:3001/api/invoices?page=1&limit=2&date=2025-09-01" | head -100

# Try with personName filter
echo -e "\n\n2. Testing personName filtering:"
curl -s "http://localhost:3001/api/invoices?page=1&limit=2&date=2025-09-01&personName=Admin" | head -100

# Try with search
echo -e "\n\n3. Testing search functionality:"
curl -s "http://localhost:3001/api/invoices?page=1&limit=2&date=2025-09-01&search=test" | head -100

echo -e "\n\n✅ Endpoint test complete. Note: Authentication required for actual data."
echo "Check browser console for API calls with authentication."
