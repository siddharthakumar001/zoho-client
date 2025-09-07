#!/bin/bash

# Test Sales Member Update Endpoint
echo "🧪 Testing Sales Member Update Endpoint"
echo "======================================"

# Get auth token
echo "1. Getting auth token..."
TOKEN=$(curl -s -X POST "http://localhost:3001/api/sales/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}' | jq -r .accessToken)

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ Failed to get auth token"
  exit 1
fi

echo "✅ Got auth token"

# Test GET sales members
echo "2. Testing GET sales members..."
MEMBERS=$(curl -s -X GET "http://localhost:3001/api/admin/sales-members" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

MEMBER_ID=$(echo "$MEMBERS" | jq -r '.data[0]._id')
echo "Using member ID: $MEMBER_ID"

# Test PUT endpoint
echo "3. Testing PUT endpoint..."
RESPONSE=$(curl -i -X PUT "http://localhost:3001/api/admin/sales-members/$MEMBER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Admin",
    "email": "admin@gmail.com",
    "phone": "9920599105",
    "topLine": 1000000,
    "monthlyTarget": 50000,
    "isActive": true
  }')

echo "$RESPONSE"

if echo "$RESPONSE" | grep -q "200 OK"; then
  echo "✅ PUT endpoint working correctly"
elif echo "$RESPONSE" | grep -q "404 Not Found"; then
  echo "❌ PUT endpoint not implemented (404)"
else
  echo "⚠️  Unexpected response"
fi
