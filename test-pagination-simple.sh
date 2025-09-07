#!/bin/bash

echo "Testing Sales Member Pagination"
echo "==============================="

# Test token
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YjE1ZmU4YjY1NDg4YWI3MWMxYjJjNiIsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwidHlwZSI6InNhbGVzIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNTc3MjIzMjU0LCJleHAiOjE3NTk4MTUyNTR9.mUk5WEi6aw0WkaT_zmo8G07setnwoV0PpFZvS6akc5Q"

echo "Page 1:"
curl -X GET "http://localhost:3001/api/admin/sales-members?page=1&limit=1" -H "Authorization: Bearer $TOKEN" | jq '.data[0].name'

echo "Page 2:"
curl -X GET "http://localhost:3001/api/admin/sales-members?page=2&limit=1" -H "Authorization: Bearer $TOKEN" | jq '.data[0].name'
