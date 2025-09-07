#!/bin/bash

echo "🧪 Testing Sales Member Pagination Fix"
echo "====================================="

# Simple test using curl with hardcoded token
# Replace with actual token
SAMPLE_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YjE1ZmU4YjY1NDg4YWI3MWMxYjJjNiIsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwidHlwZSI6InNhbGVzIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzU3MjIzMjU0LCJleHAiOjE3NTk4MTUyNTR9.mUk5WEi6aw0WkaT_zmo8G07setnwoV0PpFZvS6akc5Q"

echo "Testing if backend supports pagination..."

echo ""
echo "📄 Page 1 (limit=1):"
curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=1&limit=1" \
  -H "Authorization: Bearer $SAMPLE_TOKEN" \
  -H "Content-Type: application/json" | jq -c '{page: 1, total: .total, count: (.data | length), firstMember: .data[0].name}'

echo ""
echo "📄 Page 2 (limit=1):"
curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=2&limit=1" \
  -H "Authorization: Bearer $SAMPLE_TOKEN" \
  -H "Content-Type: application/json" | jq -c '{page: 2, total: .total, count: (.data | length), firstMember: .data[0].name}'

echo ""
echo "✅ If the names are different, pagination is working on backend"
echo "🎯 If the names are the same, there's a backend pagination issue"

echo ""
echo "📝 Frontend changes made:"
echo "• Added unique cache tags to RTK Query based on page/limit/search"
echo "• Reduced cache time from 60s to 10s for sales members"
echo "• Added manual refetch on page change"
echo "• Improved query args validation"
echo "• Added debug logging"
