#!/bin/bash

echo "🔍 Testing Invoice Page Issues - Comprehensive Test"
echo "=================================================="

# Check if frontend is running
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "❌ Frontend not running on port 3000"
    exit 1
fi

echo "✅ Frontend is accessible"

# Check if backend is running
if ! curl -s http://localhost:3001/health > /dev/null 2>&1; then
    echo "❌ Backend not running on port 3001"
    exit 1
fi

echo "✅ Backend is accessible"

echo ""
echo "📄 Expected Issues to Fix:"
echo "1. Sales person filtering not working (shows all invoices)"
echo "2. Search by invoice number/customer name not working"
echo "3. Sorting should be unified (merge newest/oldest with other fields)"
echo ""

echo "🌐 Opening Invoice page in browser..."
echo "Please test the following scenarios manually:"
echo ""
echo "1. 🔍 SEARCH TEST:"
echo "   - Type an invoice number in the search box"
echo "   - Type a customer name in the search box"
echo "   - Verify results are filtered correctly"
echo ""
echo "2. 👤 SALES PERSON FILTER TEST (Admin only):"
echo "   - Select a specific sales person from dropdown"
echo "   - Verify only that person's invoices are shown"
echo ""
echo "3. 📊 UNIFIED SORTING TEST:"
echo "   - Check that the Sort By dropdown includes both field and direction"
echo "   - Verify options like 'Date (Newest)', 'Date (Oldest)', etc."
echo "   - Test that clicking column headers works consistently"
echo ""
echo "4. 🧪 CLEAR FILTERS TEST:"
echo "   - Set some filters (search, sales person, status)"
echo "   - Click 'Clear Filters' button"
echo "   - Verify all filters are reset"
echo ""

echo "Manual testing required - please check the browser and report results."
