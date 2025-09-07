#!/bin/bash

# Test script to verify the application configuration
echo "🚀 Testing Tech4Logic Dashboard Configuration"
echo "=============================================="

# Test 1: Check if frontend is running
echo "📱 Testing Frontend (http://localhost:3000)..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo "✅ Frontend is running on port 3000"
else
    echo "❌ Frontend is not responding on port 3000"
fi

# Test 2: Check if backend is running on expected port (3001)
echo ""
echo "🔧 Testing Backend (http://localhost:3001)..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health 2>/dev/null | grep -q "200"; then
    echo "✅ Backend is running on port 3001"
    echo "🔍 Backend health check:"
    curl -s http://localhost:3001/health | jq . 2>/dev/null || echo "Response: $(curl -s http://localhost:3001/health)"
else
    echo "❌ Backend is not responding on port 3001"
    echo "   Make sure your backend server is running on port 3001"
fi

# Test 3: Check API configuration
echo ""
echo "📋 Current API Configuration:"
echo "   Frontend URL: http://localhost:3000"
echo "   Backend API: http://localhost:3001/api"
echo "   Uploads API: http://localhost:3001/api/uploads"

# Test 4: Test API endpoint (if backend is running)
echo ""
echo "🔑 Testing API Authentication Endpoint..."
response=$(curl -s -w "%{http_code}" -o /tmp/api_test_response http://localhost:3001/api/sales/auth/me 2>/dev/null)
if [ "$response" = "401" ]; then
    echo "✅ API endpoint is responding (401 Unauthorized - expected without token)"
elif [ "$response" = "200" ]; then
    echo "✅ API endpoint is responding (200 OK)"
else
    echo "⚠️  API endpoint returned: $response"
fi

echo ""
echo "🎯 Summary:"
echo "   - Frontend should be accessible at: http://localhost:3000"
echo "   - Backend should be running on: http://localhost:3001"
echo "   - Login page: http://localhost:3000/login"
echo "   - Dashboard: http://localhost:3000/dashboard (requires auth)"

echo ""
echo "📝 Next Steps:"
echo "   1. Ensure your backend server is running on port 3001"
echo "   2. Visit http://localhost:3000/login to test authentication"
echo "   3. Check browser console for any API connection errors"
