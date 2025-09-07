# Invoice Page Enhanced Filtering & Sorting - Backend Requirements

## API Endpoint: GET /api/invoices-only

### Current Parameters Supported:
- `page` - Page number for pagination
- `limit` - Items per page
- `search` - General search query
- `date` - Month filter (format: YYYY-MM-01)
- `personName` - Filter by salesperson name

### New Parameters Needed:

1. **Enhanced Sorting Support:**
   - `sortBy` - Field to sort by (date, customer_name, salesperson_name, amount, invoice_number)
   - `sortOrder` - Sort direction (asc, desc)

2. **Status Filtering:**
   - `status` - Filter by invoice status (draft, sent, paid, overdue)

3. **Advanced Search Fields:**
   - Current `search` parameter should support searching across:
     - Invoice number
     - Customer name
     - Customer email
     - Salesperson name

### Backend Implementation Notes:

1. **Search Enhancement:**
   ```javascript
   // Search should check multiple fields
   const searchConditions = [];
   if (search) {
     searchConditions.push(
       { invoice_number: { $regex: search, $options: 'i' } },
       { customer_name: { $regex: search, $options: 'i' } },
       { customer_email: { $regex: search, $options: 'i' } },
       { salesperson_name: { $regex: search, $options: 'i' } }
     );
   }
   ```

2. **Dynamic Sorting:**
   ```javascript
   const sortOptions = {
     date: 'date',
     customer_name: 'customer_name',
     salesperson_name: 'salesperson_name', 
     amount: 'total',
     invoice_number: 'invoice_number'
   };
   
   const sortField = sortOptions[sortBy] || 'date';
   const sortDirection = sortOrder === 'asc' ? 1 : -1;
   ```

3. **Status Filtering:**
   ```javascript
   if (status && status !== 'all') {
     queryConditions.status = status;
   }
   ```

### Example API Calls:

1. **Basic Search:**
   ```
   GET /api/invoices-only?search=John&page=1&limit=25
   ```

2. **Filtered and Sorted:**
   ```
   GET /api/invoices-only?personName=John%20Doe&status=paid&sortBy=amount&sortOrder=desc&page=1&limit=25
   ```

3. **Complex Query:**
   ```
   GET /api/invoices-only?search=ABC123&date=2024-09-01&sortBy=customer_name&sortOrder=asc&page=2&limit=50
   ```

### Response Format (should remain the same):
```json
{
  "data": [...],
  "total": 150,
  "page": 1,
  "limit": 25,
  "pages": 6,
  "pagination": {
    "page": 1,
    "limit": 25,
    "total": 150,
    "pages": 6
  }
}
```

## Frontend Features Implemented:

✅ **Sales Member Filtering** - Admin can filter by specific sales member
✅ **Enhanced Search** - Search by invoice #, customer name, email
✅ **Multi-field Sorting** - Sort by date, customer, salesperson, amount, invoice #
✅ **Amount Range Filtering** - Filter by amount ranges (low/medium/high)
✅ **Status Filtering** - Filter by invoice status
✅ **Clickable Column Headers** - Click to sort with visual indicators
✅ **Advanced Filter UI** - Organized, labeled filter controls
✅ **Filter Summary** - Shows active filters
✅ **Clear Filters** - Reset all filters with one click
✅ **Responsive Design** - Works on mobile and desktop

## Testing Checklist:

- [ ] Search by invoice number works
- [ ] Search by customer name works
- [ ] Sales member filtering works
- [ ] Sorting by each column works correctly
- [ ] Amount range filtering works
- [ ] Status filtering works (when backend supports it)
- [ ] Pagination works with filters applied
- [ ] Clear filters resets everything
- [ ] UI is responsive on mobile devices
- [ ] Loading states work properly
- [ ] Error handling works when API fails
