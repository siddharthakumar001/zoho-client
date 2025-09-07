#!/bin/bash

# Test the sales report page with authentication
echo "🔐 Testing Sales Report Page Content with Authentication"
echo "====================================================="

cd /Users/siddhartha/Documents/Project/zoho-client/zoho-client

# Login and get authentication token
echo "1. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/sales/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}' \
  -c cookies.txt)

echo "Login response: $LOGIN_RESPONSE"

if echo "$LOGIN_RESPONSE" | grep -q '"success":true'; then
    echo "   ✅ Login successful"
    
    # Extract token from login response
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    echo "   Token: ${TOKEN:0:50}..."
    
    # Test the sales report page with the authentication cookie
    echo ""
    echo "2. Testing sales report page with authentication..."
    SALES_REPORT_RESPONSE=$(curl -s -b cookies.txt "http://localhost:3000/dashboard/sales-report/All" \
      -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" \
      -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" \
      -w "HTTPSTATUS:%{http_code}")
    
    # Extract status code
    STATUS_CODE=$(echo "$SALES_REPORT_RESPONSE" | grep -o "HTTPSTATUS:[0-9]*" | cut -d':' -f2)
    CONTENT=$(echo "$SALES_REPORT_RESPONSE" | sed 's/HTTPSTATUS:[0-9]*$//')
    
    echo "   Status Code: $STATUS_CODE"
    echo "   Content Length: $(echo "$CONTENT" | wc -c) characters"
    echo ""
    echo "   First 1000 characters of response:"
    echo "$CONTENT" | head -c 1000
    echo ""
    echo ""
    
    # Check for specific patterns
    echo "3. Analyzing response content..."
    if echo "$CONTENT" | grep -q "Sales Report"; then
        echo "   ✅ Found 'Sales Report' text"
    else
        echo "   ❌ 'Sales Report' text not found"
    fi
    
    if echo "$CONTENT" | grep -q "__NEXT_DATA__"; then
        echo "   ✅ Found Next.js hydration data"
    else
        echo "   ❌ Next.js hydration data not found"
    fi
    
    if echo "$CONTENT" | grep -q "SalesReportPage"; then
        echo "   ✅ Found SalesReportPage component"
    else
        echo "   ❌ SalesReportPage component not found"
    fi
    
    if echo "$CONTENT" | grep -q "react"; then
        echo "   ✅ Found React references"
    else
        echo "   ❌ React references not found"
    fi
    
    # Save the full response for manual inspection
    echo "$CONTENT" > /tmp/sales-report-full-response.html
    echo ""
    echo "   📄 Full response saved to: /tmp/sales-report-full-response.html"
    
else
    echo "   ❌ Login failed"
fi
