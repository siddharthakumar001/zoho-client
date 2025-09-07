#!/bin/bash

# Comprehensive Application Test Script
# Tests all major endpoints and functionality

echo "🚀 Testing Tech4Logic Dashboard - Full Application Test"
echo "======================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test configuration
API_URL="${NEXT_PUBLIC_API_URL:-http://localhost:3001}"
FRONTEND_URL="http://localhost:3000"
ADMIN_EMAIL="admin@gmail.com"
ADMIN_PASSWORD="Admin@123"

echo -e "${YELLOW}Configuration:${NC}"
echo "API URL: $API_URL"
echo "Frontend URL: $FRONTEND_URL"
echo ""

# Function to test API endpoint
test_endpoint() {
    local endpoint=$1
    local expected_status=$2
    local description=$3
    local method=${4:-GET}
    local data=${5:-""}
    local token=${6:-""}
    
    echo -n "Testing $description: "
    
    if [ "$method" = "POST" ]; then
        if [ -n "$token" ]; then
            status=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_URL$endpoint" \
                -H "Content-Type: application/json" \
                -H "Authorization: Bearer $token" \
                -d "$data" 2>/dev/null)
        else
            status=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_URL$endpoint" \
                -H "Content-Type: application/json" \
                -d "$data" 2>/dev/null)
        fi
    else
        if [ -n "$token" ]; then
            status=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL$endpoint" \
                -H "Authorization: Bearer $token" 2>/dev/null)
        else
            status=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL$endpoint" 2>/dev/null)
        fi
    fi
    
    if [ "$status" = "$expected_status" ]; then
        echo -e "${GREEN}✅ PASS${NC} (Status: $status)"
    else
        echo -e "${RED}❌ FAIL${NC} (Expected: $expected_status, Got: $status)"
    fi
}

echo -e "${BLUE}1. Testing Public Endpoints${NC}"
test_endpoint "/health" "200" "Health check"
test_endpoint "/api/zoho-routes/invoices" "200" "Zoho proxy invoices (public)"

echo ""
echo -e "${BLUE}2. Testing Authentication Flow${NC}"

# Login to get token
echo -n "Logging in to get token: "
login_response=$(curl -s -X POST "$API_URL/api/sales/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" \
    -c /tmp/test_cookies.txt 2>/dev/null)

if echo "$login_response" | grep -q "accessToken"; then
    echo -e "${GREEN}✅ Login successful${NC}"
    TOKEN=$(echo "$login_response" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
else
    echo -e "${RED}❌ Login failed${NC}"
    TOKEN=""
fi

echo ""
echo -e "${BLUE}3. Testing Protected Endpoints${NC}"
test_endpoint "/api/sales/auth/me" "200" "Get current user" "GET" "" "$TOKEN"
test_endpoint "/api/admin/sales-members?page=1&limit=10" "200" "Sales members list" "GET" "" "$TOKEN"

echo ""
echo -e "${BLUE}4. Testing Data Endpoints (with required date parameter)${NC}"
DATE_PARAM="2025-08-01"
test_endpoint "/api/invoices?date=$DATE_PARAM&page=1&limit=10" "200" "Invoices (full)" "GET" "" "$TOKEN"
test_endpoint "/api/invoices-only?date=$DATE_PARAM&page=1&limit=10" "200" "Invoices (minimal)" "GET" "" "$TOKEN"
test_endpoint "/api/purchaseorders?date=$DATE_PARAM&page=1&limit=10" "200" "Purchase orders" "GET" "" "$TOKEN"
test_endpoint "/api/pi-summary?date=$DATE_PARAM&page=1&limit=25" "200" "PI Summary" "GET" "" "$TOKEN"

echo ""
echo -e "${BLUE}5. Testing Frontend Pages${NC}"
echo -n "Frontend accessibility: "
frontend_status=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" 2>/dev/null)
if [ "$frontend_status" = "200" ]; then
    echo -e "${GREEN}✅ Frontend accessible${NC}"
else
    echo -e "${RED}❌ Frontend not accessible (Status: $frontend_status)${NC}"
fi

echo -n "Dashboard redirect check: "
dashboard_status=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL/dashboard" 2>/dev/null)
if [ "$dashboard_status" = "200" ] || [ "$dashboard_status" = "302" ] || [ "$dashboard_status" = "307" ]; then
    echo -e "${GREEN}✅ Dashboard accessible/redirects properly${NC}"
else
    echo -e "${YELLOW}⚠️ Dashboard status: $dashboard_status${NC}"
fi

echo ""
echo -e "${BLUE}6. API Response Structure Tests${NC}"

# Test invoice response structure
echo -n "Invoice API response structure: "
invoice_response=$(curl -s "$API_URL/api/invoices?date=$DATE_PARAM&page=1&limit=5" \
    -H "Authorization: Bearer $TOKEN" 2>/dev/null)

if echo "$invoice_response" | grep -q '"data"' && echo "$invoice_response" | grep -q '"total"'; then
    echo -e "${GREEN}✅ Correct structure${NC}"
else
    echo -e "${YELLOW}⚠️ Check response structure${NC}"
    echo "Response preview: $(echo "$invoice_response" | head -c 200)..."
fi

# Test invoices-only response structure
echo -n "Invoices-only API response structure: "
invoices_only_response=$(curl -s "$API_URL/api/invoices-only?date=$DATE_PARAM&page=1&limit=5" \
    -H "Authorization: Bearer $TOKEN" 2>/dev/null)

if echo "$invoices_only_response" | grep -q '"data"' || echo "$invoices_only_response" | grep -q '"items"'; then
    echo -e "${GREEN}✅ Correct structure${NC}"
else
    echo -e "${YELLOW}⚠️ Check response structure${NC}"
    echo "Response preview: $(echo "$invoices_only_response" | head -c 200)..."
fi

echo ""
echo -e "${BLUE}7. Logout Test${NC}"
test_endpoint "/api/sales/auth/logout" "200" "Logout" "POST" "" "$TOKEN"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Application Configuration Test Complete!${NC}"
echo -e "${GREEN}========================================${NC}"

echo ""
echo -e "${YELLOW}Manual Verification Checklist:${NC}"
echo "□ Login at $FRONTEND_URL/login with admin@gmail.com / Admin@123"
echo "□ Dashboard loads with data for August 2025"
echo "□ Invoices page shows invoice list with pagination"
echo "□ Purchase Orders page shows PO list"
echo "□ Sales Report page shows PI summary with profit calculations" 
echo "□ All tables show data and not empty states"
echo "□ Month filter works on all pages"
echo "□ Search functionality works"
echo "□ Logout clears session and redirects to login"

echo ""
echo "🔧 If any tests failed:"
echo "1. Ensure backend is running on port 3001"
echo "2. Ensure frontend is running on port 3000"
echo "3. Check backend logs for errors"
echo "4. Verify database has sample data for August 2025"

# Cleanup
rm -f /tmp/test_cookies.txt
