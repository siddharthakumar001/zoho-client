#!/bin/bash

# Comprehensive PI Summary API Validation Script
echo "🧪 Validating PI Summary API Configuration"
echo "=========================================="

cd /Users/siddhartha/Documents/Project/zoho-client/zoho-client

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if backend server is running
echo -e "${BLUE}1. Checking Backend Server Status${NC}"
if lsof -i :3001 > /dev/null 2>&1; then
    echo "   ✅ Backend server is running on port 3001"
    BACKEND_RUNNING=true
else
    echo "   ❌ Backend server is NOT running on port 3001"
    echo "   💡 Please start your backend server first"
    BACKEND_RUNNING=false
fi

# Check if frontend server is running
echo ""
echo -e "${BLUE}2. Checking Frontend Server Status${NC}"
if lsof -i :3000 > /dev/null 2>&1; then
    echo "   ✅ Frontend server is running on port 3000"
    FRONTEND_RUNNING=true
else
    echo "   ❌ Frontend server is NOT running on port 3000"
    echo "   💡 Please start your frontend server with: npm run dev"
    FRONTEND_RUNNING=false
fi

# If backend is running, test PI Summary API
if [ "$BACKEND_RUNNING" = true ]; then
    echo ""
    echo -e "${BLUE}3. Testing PI Summary API${NC}"
    
    # First, login to get authentication token
    echo "   Logging in to get authentication token..."
    LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/sales/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@gmail.com","password":"Admin@123"}' \
      -c cookies.txt)
    
    if echo "$LOGIN_RESPONSE" | grep -q "accessToken\|success"; then
        echo "   ✅ Login successful"
        
        # Test PI Summary API endpoint
        echo ""
        echo "   Testing PI Summary endpoints..."
        
        # Test 1: Basic PI Summary API
        echo "   📊 Testing: GET /api/pi-summary?date=2024-12-01"
        PI_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" \
          -b cookies.txt \
          "http://localhost:3001/api/pi-summary?date=2024-12-01")
        
        PI_STATUS=$(echo "$PI_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
        PI_CONTENT=$(echo "$PI_RESPONSE" | sed 's/HTTPSTATUS:[0-9]*$//')
        
        echo "      Status: $PI_STATUS"
        if [ "$PI_STATUS" = "200" ]; then
            echo "      ✅ PI Summary API is working!"
            echo "      Response preview:"
            echo "$PI_CONTENT" | head -c 200
            echo "..."
        elif [ "$PI_STATUS" = "404" ]; then
            echo "      ❌ PI Summary API endpoint not found (404)"
            echo "      🔧 This means the route is not registered in the backend server"
        else
            echo "      ⚠️  Unexpected status: $PI_STATUS"
            echo "      Response: $PI_CONTENT"
        fi
        
        # Test 2: PI Summary with personName parameter
        echo ""
        echo "   📊 Testing: GET /api/pi-summary?date=2024-12-01&personName=Admin"
        PI_PERSON_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" \
          -b cookies.txt \
          "http://localhost:3001/api/pi-summary?date=2024-12-01&personName=Admin")
        
        PI_PERSON_STATUS=$(echo "$PI_PERSON_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
        echo "      Status: $PI_PERSON_STATUS"
        
        # Test 3: PI Summary with salesperson parameter (alternative)
        echo ""
        echo "   📊 Testing: GET /api/pi-summary?date=2024-12-01&salesperson=Admin"
        PI_SP_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" \
          -b cookies.txt \
          "http://localhost:3001/api/pi-summary?date=2024-12-01&salesperson=Admin")
        
        PI_SP_STATUS=$(echo "$PI_SP_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
        echo "      Status: $PI_SP_STATUS"
        
    else
        echo "   ❌ Login failed"
        echo "   Response: $LOGIN_RESPONSE"
    fi
    
    # Clean up
    rm -f cookies.txt
else
    echo ""
    echo -e "${YELLOW}⚠️  Cannot test PI Summary API - backend server not running${NC}"
fi

# If frontend is running, check for console errors
if [ "$FRONTEND_RUNNING" = true ]; then
    echo ""
    echo -e "${BLUE}4. Checking Sales Report Page${NC}"
    
    # Test the sales report page accessibility
    SALES_REPORT_RESPONSE=$(curl -s -w "HTTPSTATUS:%{http_code}" \
      "http://localhost:3000/dashboard/sales-report/All")
    
    SALES_REPORT_STATUS=$(echo "$SALES_REPORT_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
    echo "   Sales report page status: $SALES_REPORT_STATUS"
    
    if [ "$SALES_REPORT_STATUS" = "200" ]; then
        echo "   ✅ Sales report page is accessible"
    elif [ "$SALES_REPORT_STATUS" = "302" ] || [ "$SALES_REPORT_STATUS" = "307" ]; then
        echo "   🔄 Sales report page redirects (likely to login)"
    else
        echo "   ⚠️  Unexpected response: $SALES_REPORT_STATUS"
    fi
fi

echo ""
echo -e "${BLUE}5. Next Steps${NC}"
if [ "$BACKEND_RUNNING" = false ]; then
    echo "   🚀 Start backend server: cd to backend directory and run the server"
fi
if [ "$FRONTEND_RUNNING" = false ]; then
    echo "   🚀 Start frontend server: npm run dev"
fi
echo "   🔍 Check browser console for JavaScript errors when visiting:"
echo "      http://localhost:3000/dashboard/sales-report/All"
echo ""
echo "   📋 Expected PI Summary Response Structure:"
echo "   {"
echo "     \"filters\": { \"month\": \"2024-01\", \"personName\": null },"
echo "     \"pagination\": { \"page\": 1, \"limit\": 25, \"total\": 0, \"pages\": 0 },"
echo "     \"data\": ["
echo "       {"
echo "         \"pi\": \"PI-001\","
echo "         \"salespersonName\": \"Admin\","
echo "         \"customerName\": \"Acme Corp\","
echo "         \"invoiceTotal\": 1000,"
echo "         \"poTotal\": 800,"
echo "         \"difference\": 200"
echo "       }"
echo "     ]"
echo "   }"

echo ""
echo "✅ Validation script completed"
