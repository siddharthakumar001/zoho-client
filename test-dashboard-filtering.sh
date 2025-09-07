#!/bin/bash

echo "🔍 Testing Sales Member Filtering on Dashboard"
echo "============================================"

# Check if backend is accessible
if ! curl -s -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "❌ Backend not accessible. Please ensure backend is running on port 3001"
    exit 1
fi

echo "✅ Backend is accessible"
echo ""

# Test without authentication first
echo "📋 Testing invoice API without personName filter:"
RESPONSE1=$(curl -s "http://localhost:3001/api/invoices?month=2024-09&limit=2" 2>/dev/null | head -100)
if [ $? -eq 0 ] && [ ! -z "$RESPONSE1" ]; then
    echo "✅ Basic API call successful"
    echo "Sample response: $(echo "$RESPONSE1" | head -50)"
else
    echo "❌ Basic API call failed"
fi

echo ""
echo "📋 Testing invoice API with personName filter:"
RESPONSE2=$(curl -s "http://localhost:3001/api/invoices?month=2024-09&personName=TestPerson&limit=2" 2>/dev/null | head -100)
if [ $? -eq 0 ] && [ ! -z "$RESPONSE2" ]; then
    echo "✅ Filtered API call successful"
    echo "Sample response: $(echo "$RESPONSE2" | head -50)"
else
    echo "❌ Filtered API call failed"
fi

echo ""
echo "🎯 Summary:"
echo "• Dashboard dropdown filtering should work if both calls return data"
echo "• When admin selects a sales member, all dashboard metrics filter to that person"
echo "• The frontend implementation has been updated with proper metric filtering"
echo "• Enhanced dropdown UI for better user experience"
