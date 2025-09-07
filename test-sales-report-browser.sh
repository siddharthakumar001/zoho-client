#!/bin/bash

# Test the sales report page in the browser to see what's happening
echo "🧪 Testing Sales Report Page in Browser..."

# Start the development server in background
echo "📡 Starting dev server..."
cd /Users/siddhartha/Documents/Project/zoho-client/zoho-client
npm run dev &
DEV_PID=$!

# Wait for server to start
echo "⏳ Waiting for dev server to start..."
sleep 10

# Test if server is running
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Dev server is running"
    
    # Test the sales report page directly
    echo "🔍 Testing sales report page..."
    echo "URL: http://localhost:3000/dashboard/sales-report/test-user"
    
    # Get the page content
    curl -s -H "Accept: text/html" "http://localhost:3000/dashboard/sales-report/test-user" > /tmp/sales-report-response.html
    
    echo "📄 Page response size: $(wc -c < /tmp/sales-report-response.html) bytes"
    echo "📄 First 500 characters of response:"
    head -c 500 /tmp/sales-report-response.html
    echo ""
    echo ""
    
    # Check for specific patterns in the response
    echo "🔍 Checking for React components in response..."
    if grep -q "SalesReportPage" /tmp/sales-report-response.html; then
        echo "✅ Found SalesReportPage component"
    else
        echo "❌ SalesReportPage component not found"
    fi
    
    if grep -q "Sales Report" /tmp/sales-report-response.html; then
        echo "✅ Found 'Sales Report' text"
    else
        echo "❌ 'Sales Report' text not found"
    fi
    
    if grep -q "__NEXT_DATA__" /tmp/sales-report-response.html; then
        echo "✅ Found Next.js data"
    else
        echo "❌ Next.js data not found"
    fi
    
    # Check for errors in the response
    if grep -q "error" /tmp/sales-report-response.html; then
        echo "⚠️ Found 'error' in response"
    fi
    
    if grep -q "Error" /tmp/sales-report-response.html; then
        echo "⚠️ Found 'Error' in response"
    fi
    
else
    echo "❌ Dev server failed to start"
fi

# Clean up
echo "🧹 Stopping dev server..."
kill $DEV_PID 2>/dev/null
wait $DEV_PID 2>/dev/null

echo "✅ Test completed"
