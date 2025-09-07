#!/bin/bash

echo "🔍 Testing Invoice API Functionality"
echo "===================================="

# Test if backend is running
if ! curl -s http://localhost:3001/health > /dev/null 2>&1; then
    echo "❌ Backend not running on port 3001"
    echo "Please start the backend server first"
    exit 1
fi

echo "✅ Backend is running"
echo ""

# Test token (replace with valid token)
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YjE1ZmU4YjY1NDg4YWI3MWMxYjJjNiIsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwidHlwZSI6InNhbGVzIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzU3MjIzMjU0LCJleHAiOjE3NTk4MTUyNTR9.mUk5WEi6aw0WkaT_zmo8G07setnwoV0PpFZvS6akc5Q"

echo "🧪 Test 1: Basic API call without filters"
curl -s -X GET "http://localhost:3001/api/invoices-only?page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'

echo ""
echo "🧪 Test 2: Search functionality"
curl -s -X GET "http://localhost:3001/api/invoices-only?search=test&page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'

echo ""
echo "🧪 Test 3: PersonName filtering"
curl -s -X GET "http://localhost:3001/api/invoices-only?personName=John&page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'

echo ""
echo "🧪 Test 4: Sorting test"
curl -s -X GET "http://localhost:3001/api/invoices-only?sortBy=customer_name&sortOrder=asc&page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'

echo ""
echo "🧪 Test 5: Check what parameters are actually being processed"
curl -s -X GET "http://localhost:3001/api/invoices-only?search=test&personName=John&sortBy=amount&sortOrder=desc&page=1&limit=1" \
  -H "Authorization: Bearer $TOKEN" | jq '{total, page, limit, filters}'
