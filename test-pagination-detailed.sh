#!/bin/bash
echo "🧪 Testing Sales Members Pagination"
echo "=================================="

# Get auth token
echo "Getting auth token..."
RESPONSE=$(curl -s -X POST "http://localhost:3001/api/sales/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}')

TOKEN=$(echo "$RESPONSE" | jq -r .accessToken)

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ Failed to get auth token"
  echo "Response: $RESPONSE"
  exit 1
fi

echo "✅ Got auth token"

# Test total count first
echo ""
echo "Getting total sales members count:"
TOTAL_RESPONSE=$(curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=1&limit=100" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

echo "$TOTAL_RESPONSE" | jq '{total: .total, count: (.data | length), dataStructure: .data[0] | keys}'

# Test Page 1
echo ""
echo "📄 Testing Page 1 (limit=2):"
PAGE1_RESPONSE=$(curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

echo "$PAGE1_RESPONSE" | jq '{page: 1, total: .total, count: (.data | length), members: [.data[] | {name, email, _id}]}'

# Test Page 2
echo ""
echo "📄 Testing Page 2 (limit=2):"
PAGE2_RESPONSE=$(curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=2&limit=2" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

echo "$PAGE2_RESPONSE" | jq '{page: 2, total: .total, count: (.data | length), members: [.data[] | {name, email, _id}]}'

# Test Page 3
echo ""
echo "📄 Testing Page 3 (limit=2):"
PAGE3_RESPONSE=$(curl -s -X GET "http://localhost:3001/api/admin/sales-members?page=3&limit=2" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

echo "$PAGE3_RESPONSE" | jq '{page: 3, total: .total, count: (.data | length), members: [.data[] | {name, email, _id}]}'

echo ""
echo "🔍 Checking for duplicate data across pages..."

# Extract IDs from each page
PAGE1_IDS=$(echo "$PAGE1_RESPONSE" | jq -r '.data[]._id')
PAGE2_IDS=$(echo "$PAGE2_RESPONSE" | jq -r '.data[]._id')
PAGE3_IDS=$(echo "$PAGE3_RESPONSE" | jq -r '.data[]._id')

echo "Page 1 IDs: $PAGE1_IDS"
echo "Page 2 IDs: $PAGE2_IDS"
echo "Page 3 IDs: $PAGE3_IDS"

# Check for duplicates
ALL_IDS="$PAGE1_IDS $PAGE2_IDS $PAGE3_IDS"
UNIQUE_IDS=$(echo "$ALL_IDS" | tr ' ' '\n' | sort | uniq)
TOTAL_IDS=$(echo "$ALL_IDS" | wc -w)
UNIQUE_COUNT=$(echo "$UNIQUE_IDS" | wc -w)

echo ""
echo "Total IDs across pages: $TOTAL_IDS"
echo "Unique IDs: $UNIQUE_COUNT"

if [ "$TOTAL_IDS" -eq "$UNIQUE_COUNT" ]; then
  echo "✅ No duplicate data found - pagination working correctly"
else
  echo "❌ Duplicate data found - pagination issue detected"
fi
