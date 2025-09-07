# PI Summary API Integration Guide

## 🚨 ISSUE IDENTIFIED

The PI Summary API endpoint `/api/pi-summary` is returning 404 because:
- The current server (`server-auth.js`) doesn't have this route registered
- The route exists in the routed server (`index.js`) but that's not currently running

## 🔧 SOLUTION: Add PI Summary to server-auth.js

Based on your instructions, here's how to add the PI Summary route to the currently running server:

### Step 1: Import the Controller

Add this import at the top of `server-auth.js`:

```javascript
// ...existing imports...
import { listPiSummaryOnly } from "./src/controllers/salesController.js";
// ...existing imports...
```

### Step 2: Add the Route

Add this route after your existing routes/middleware in `server-auth.js`:

```javascript
// ...existing routes...

// PI Summary endpoint - monthly sales/profit analysis
app.get('/api/pi-summary', authenticateToken, listPiSummaryOnly(Invoice, PurchaseOrder));

// ...existing routes...
```

### Step 3: Complete server-auth.js Example

Here's how your `server-auth.js` should look with the PI Summary route:

```javascript
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
// ...other existing imports...
import { listPiSummaryOnly } from "./src/controllers/salesController.js";

const app = express();

// ...existing middleware...

// ...existing routes...

// Add PI Summary route
app.get('/api/pi-summary', authenticateToken, listPiSummaryOnly(Invoice, PurchaseOrder));

// ...rest of server setup...
```

## 📝 API Specification

### Endpoint
```
GET /api/pi-summary
```

### Authentication
- **Required**: Cookie `accessTokenSales` or `Authorization: Bearer <token>`

### Parameters
- **Required**: `date=YYYY-MM-DD` (month-scoped, e.g., `2025-08-01`)
- **Optional**: 
  - `salesperson=Name` OR `personName=Name` (filter by salesperson)
  - `page=1` (pagination, default: 1)
  - `limit=25` (items per page, default: 25, max: 100)

### Example Requests

#### Get Token
```bash
curl -s -X POST http://localhost:3001/api/sales/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"Admin@123"}' | jq -r .accessToken
```

#### PI Summary for All Salespeople
```bash
curl "http://localhost:3001/api/pi-summary?date=2025-08-01&page=1&limit=25" \
  -H "Authorization: Bearer <token>"
```

#### PI Summary for Specific Salesperson
```bash
curl "http://localhost:3001/api/pi-summary?date=2025-08-01&personName=Admin" \
  -H "Authorization: Bearer <token>"
```

### Response Format
```json
{
  "filters": {
    "month": "2025-08",
    "personName": "Admin"
  },
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 10,
    "pages": 1
  },
  "data": [
    {
      "pi": "unique_identifier",
      "salespersonName": "Admin",
      "customerName": "Customer Name",
      "invoiceTotal": 100000,
      "poTotal": 85000,
      "difference": 15000
    }
  ],
  "items": [], // alias for data
  "page": 1,
  "limit": 25,
  "total": 10,
  "pages": 1
}
```

## 🧪 Testing After Implementation

### 1. Test Basic Endpoint
```bash
curl -s "http://localhost:3001/api/pi-summary?date=2025-08-01" \
  -H "Authorization: Bearer <token>" \
  -w "HTTPSTATUS:%{http_code}"
```

### 2. Test with Frontend
1. Restart your backend server after adding the route
2. Go to: http://localhost:3000/dashboard/sales-report/All
3. Select a month that has data
4. Check if profit metrics now show real data instead of estimated

### 3. Verify API Response
```bash
# Should return 200 with data, not 404
curl -s "http://localhost:3001/api/pi-summary?date=2025-08-01&personName=Admin" \
  -H "Authorization: Bearer <token>" | jq .
```

## 🔧 Frontend Integration Status

The frontend sales report page is already configured to use this API:

### Current API Call
```javascript
const piSummaryParams = {
  date: `${selectedMonth}-01`, // Format as YYYY-MM-01
  ...(actualPersonName && { personName: actualPersonName }) // Using personName parameter
};

const { 
  data: piData, 
  isLoading: piLoading, 
  error: piError 
} = useGetOnlyPiSummaryQuery(piSummaryParams);
```

### What Will Happen After Backend Fix
1. ✅ **Total Profit**: Will show real profit data instead of estimated
2. ✅ **Profit Margin**: Will calculate accurate percentages
3. ✅ **Status Indicator**: Will show "API Available" instead of "Not Available"
4. ✅ **Real-time Updates**: Monthly data will be accurate

## 🎯 Next Steps

1. **Add the route to server-auth.js** as shown above
2. **Restart the backend server**
3. **Test the API endpoint** using the curl commands
4. **Refresh the sales report page** to see real profit data

## 🏁 Expected Result

After implementing this fix:
- ✅ PI Summary API will return 200 instead of 404
- ✅ Sales report page will show real profit data
- ✅ Month selector will work with accurate historical profit data
- ✅ Status indicator will show "API Available"

The sales report page is already fully prepared to handle this data - it just needs the backend route to be available!
