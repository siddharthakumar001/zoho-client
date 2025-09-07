#!/bin/bash

# Quick test to check the sales report page with simplified debugging
echo "🔍 Testing Sales Report Page with Debug Info"
echo "============================================="

# Check if frontend is running
echo "1. Frontend Status:"
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo "   ✅ Frontend running"
else
    echo "   ❌ Frontend not running"
    exit 1
fi

# Check if the sales report page responds
echo ""
echo "2. Sales Report Page Response:"
response_code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/dashboard/sales-report/All")
echo "   Status Code: $response_code"

if [ "$response_code" = "200" ]; then
    echo "   ✅ Page responds with 200 OK"
elif [ "$response_code" = "302" ] || [ "$response_code" = "301" ]; then
    echo "   ⚠️ Page redirecting (likely to login)"
else
    echo "   ❌ Unexpected response: $response_code"
fi

# Test login page
echo ""
echo "3. Login Page Status:"
login_code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/login")
echo "   Login page status: $login_code"

# Check if backend is responding
echo ""
echo "4. Backend API Status:"
api_code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3001/health" 2>/dev/null)
if [ "$api_code" = "200" ]; then
    echo "   ✅ Backend responding"
else
    echo "   ❌ Backend not responding (status: $api_code)"
fi

echo ""
echo "Next Steps:"
echo "1. Open browser and go to: http://localhost:3000/dashboard/sales-report/All"
echo "2. Open browser console (F12) to see debug logs"
echo "3. Look for console messages starting with '🔍'"
