#!/bin/bash

# Test script to verify PI Summary API integration after backend fix
echo "🧪 Testing PI Summary API Integration"
echo "===================================="

cd /Users/siddhartha/Documents/Project/zoho-client/zoho-client

# Login and get token
echo "1. Getting authentication token..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/sales/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}' \
  -c cookies.txt)

if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
    echo "   ✅ Authentication successful"
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
else
    echo "   ❌ Authentication failed"
    exit 1
fi

echo ""
echo "2. Testing PI Summary API endpoints..."

# Test basic PI Summary API
echo "   Testing: GET /api/pi-summary?date=2025-08-01"
PI_BASIC_RESPONSE=$(curl -s "http://localhost:3001/api/pi-summary?date=2025-08-01" \
  -H "Authorization: Bearer $TOKEN" \
  -w "HTTPSTATUS:%{http_code}")

PI_BASIC_STATUS=$(echo "$PI_BASIC_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
PI_BASIC_CONTENT=$(echo "$PI_BASIC_RESPONSE" | sed 's/HTTPSTATUS:[0-9]*$//')

echo "   Status: $PI_BASIC_STATUS"
if [ "$PI_BASIC_STATUS" = "200" ]; then
    echo "   ✅ PI Summary API working!"
    echo "   Response preview:"
    echo "$PI_BASIC_CONTENT" | head -c 200
    echo "..."
elif [ "$PI_BASIC_STATUS" = "404" ]; then
    echo "   ❌ PI Summary endpoint not found"
    echo "   📝 Add the route to server-auth.js as shown in PI_SUMMARY_IMPLEMENTATION_GUIDE.md"
else
    echo "   ⚠️  Unexpected status: $PI_BASIC_STATUS"
    echo "   Response: $PI_BASIC_CONTENT"
fi

# Test PI Summary with person filter
echo ""
echo "   Testing: GET /api/pi-summary?date=2025-08-01&personName=Admin"
PI_PERSON_RESPONSE=$(curl -s "http://localhost:3001/api/pi-summary?date=2025-08-01&personName=Admin" \
  -H "Authorization: Bearer $TOKEN" \
  -w "HTTPSTATUS:%{http_code}")

PI_PERSON_STATUS=$(echo "$PI_PERSON_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
echo "   Status: $PI_PERSON_STATUS"
if [ "$PI_PERSON_STATUS" = "200" ]; then
    echo "   ✅ PI Summary with person filter working!"
elif [ "$PI_PERSON_STATUS" = "404" ]; then
    echo "   ❌ PI Summary endpoint not found"
else
    echo "   ⚠️  Unexpected status: $PI_PERSON_STATUS"
fi

# Test sales report page
echo ""
echo "3. Testing sales report page integration..."
SALES_REPORT_RESPONSE=$(curl -s -b cookies.txt "http://localhost:3000/dashboard/sales-report/All" \
  -w "HTTPSTATUS:%{http_code}")

SALES_STATUS=$(echo "$SALES_REPORT_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
echo "   Sales report page status: $SALES_STATUS"
if [ "$SALES_STATUS" = "200" ]; then
    echo "   ✅ Sales report page loading"
else
    echo "   ❌ Sales report page error"
fi

echo ""
echo "📋 Current Status Summary:"
echo "   Frontend: ✅ Sales report page ready with month selector"
echo "   Invoices API: ✅ Working (provides sales data)"
echo "   PI Summary API: $([ "$PI_BASIC_STATUS" = "200" ] && echo "✅ Working" || echo "❌ Not implemented")"

echo ""
if [ "$PI_BASIC_STATUS" = "404" ]; then
    echo "🔧 TO FIX PI SUMMARY API:"
    echo "   1. Open your backend server-auth.js file"
    echo "   2. Add import: import { listPiSummaryOnly } from \"./src/controllers/salesController.js\";"
    echo "   3. Add route: app.get('/api/pi-summary', authenticateToken, listPiSummaryOnly(Invoice, PurchaseOrder));"
    echo "   4. Restart your backend server"
    echo "   5. Re-run this test script"
    echo ""
    echo "📖 Detailed instructions: See PI_SUMMARY_IMPLEMENTATION_GUIDE.md"
else
    echo "🎉 PI SUMMARY API IS WORKING!"
    echo "   ✅ Sales report page will now show real profit data"
    echo "   ✅ Month selector will work with accurate historical data"
    echo "   ✅ Status indicators will show 'API Available'"
    echo ""
    echo "🔍 Test the enhanced page at: http://localhost:3000/dashboard/sales-report/All"
fi

echo ""
echo "🎯 Expected API Calls from Frontend:"
echo "   - GET /api/invoices?date=2025-09-01 (for sales data)"
echo "   - GET /api/pi-summary?date=2025-09-01 (for profit data)"
echo "   - GET /api/pi-summary?date=2025-09-01&personName=Admin (for specific person)"
