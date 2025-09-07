#!/bin/bash

# Test script with authentication
echo "🔐 Testing Sales Report Page with Authentication"
echo "==============================================="

API_URL="http://localhost:3001/api"
FRONTEND_URL="http://localhost:3000"

# Step 1: Login to get authentication token
echo "1. Attempting to log in..."
login_response=$(curl -s -X POST "$API_URL/sales/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}' \
  -c cookies.txt)

echo "Login response: $login_response"

# Check if login was successful
if echo "$login_response" | grep -q "accessToken\|token"; then
    echo "   ✅ Login successful"
    
    # Step 2: Test accessing the sales report page with cookies
    echo ""
    echo "2. Testing sales report page with authentication..."
    
    # Use cookies from login to access the protected page
    response_code=$(curl -s -b cookies.txt -o /dev/null -w "%{http_code}" "$FRONTEND_URL/dashboard/sales-report/All")
    echo "   Status Code: $response_code"
    
    if [ "$response_code" = "200" ]; then
        echo "   ✅ Sales report page accessible with authentication"
    else
        echo "   ❌ Still getting status: $response_code"
    fi
    
    # Step 3: Test the PI Summary API endpoint directly
    echo ""
    echo "3. Testing PI Summary API endpoint..."
    pi_response=$(curl -s -b cookies.txt -w "Status: %{http_code}" "$API_URL/pi-summary?salesPersonName=All&month=2025-09")
    echo "   PI Summary API response: $pi_response"
    
else
    echo "   ❌ Login failed"
    echo "   Response: $login_response"
fi

# Clean up
rm -f cookies.txt

echo ""
echo "Manual Testing Steps:"
echo "1. Go to http://localhost:3000/login"
echo "2. Login with: admin@gmail.com / Admin@123"
echo "3. After successful login, navigate to: http://localhost:3000/dashboard/sales-report/All"
echo "4. Open browser console (F12) to see debug messages"
