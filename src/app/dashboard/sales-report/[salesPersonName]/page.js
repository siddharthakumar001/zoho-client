'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useGetOnlyInvoicesQuery, useGetOnlyPiSummaryQuery, useGetSalesMeQuery, useGetSalesMembersQuery } from '@/redux/features/api/zohoApi';
import moment from 'moment';
import { Calendar, TrendingUp, DollarSign, Percent, Users } from 'lucide-react';

export default function SalesReportPage() {
  const params = useParams();
  const salesPersonName = params.salesPersonName;
  
  // Get current user info to check if admin
  const { data: me } = useGetSalesMeQuery();
  const isAdmin = !!me?.isAdmin || me?.role === "admin";
  
  // Month state - format: YYYY-MM
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Sales person filter state
  const [selectedSalesPerson, setSelectedSalesPerson] = useState(() => {
    // If URL has a specific person, use it; otherwise default to 'All'
    return salesPersonName !== 'All' ? decodeURIComponent(salesPersonName) : 'All';
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch sales members for the dropdown (only if admin)
  const { 
    data: salesMembersData, 
    isLoading: salesMembersLoading,
    error: salesMembersError 
  } = useGetSalesMembersQuery({}, {
    skip: !isAdmin // Only fetch if user is admin
  });

  const salesMembers = salesMembersData?.data || salesMembersData?.items || [];

  // Determine actual person name for API calls based on selected filter
  const actualPersonName = selectedSalesPerson !== 'All' ? selectedSalesPerson : undefined;
  
  // API parameters based on the endpoints you specified:
  // Monthly sales report (all salespeople): GET /api/invoices?date=2024-01-01
  // Monthly sales report for a specific person: GET /api/invoices?date=2024-01-01&personName=Jane%20Doe
  // Monthly PI summary for a person: GET /api/pi-summary?date=2024-01-01&salesperson=Jane%20Doe
  
  const invoiceParams = {
    date: `${selectedMonth}-01`, // Format as YYYY-MM-01
    ...(actualPersonName && { personName: actualPersonName }),
    limit: 1000 // Get all records for the month
  };
  
  const piSummaryParams = {
    date: `${selectedMonth}-01`, // Format as YYYY-MM-01
    ...(actualPersonName && { personName: actualPersonName }) // Use personName for consistency
  };

  // Fetch invoices data for sales calculation
  const { 
    data: invoicesData, 
    isLoading: invoicesLoading, 
    error: invoicesError 
  } = useGetOnlyInvoicesQuery(invoiceParams);
  
  // Fetch PI Summary data (may not be available yet)
  const { 
    data: piData, 
    isLoading: piLoading, 
    error: piError 
  } = useGetOnlyPiSummaryQuery(piSummaryParams, {
    skip: false // We'll handle the error gracefully if endpoint doesn't exist
  });

  // Extract invoice data
  const invoices = invoicesData?.data || [];
  
  // Calculate totals from invoices
  const totalSales = invoices.reduce((sum, invoice) => {
    const amount = parseFloat(invoice.total || invoice.amount || 0);
    return sum + amount;
  }, 0);
  
  const totalInvoices = invoices.length;
  
  // Calculate profit from PI Summary if available, otherwise estimate
  const piSummaryData = piData?.data || [];
  const totalProfit = piSummaryData.reduce((sum, item) => {
    // API returns 'difference' field which represents profit
    const profit = parseFloat(item.difference || item.profit || item.Profit || 0);
    return sum + profit;
  }, 0);
  
  const profitMargin = totalSales > 0 ? ((totalProfit / totalSales) * 100) : 0;
  
  // Pagination calculations
  const totalItems = invoices.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedInvoices = invoices.slice(startIndex, endIndex);

  // Reset to page 1 when month or sales person changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedSalesPerson]);
  
  // Generate month options for the last 12 months
  const monthOptions = [];
  for (let i = 0; i < 12; i++) {
    const date = moment().subtract(i, 'months');
    monthOptions.push({
      value: date.format('YYYY-MM'),
      label: date.format('MMMM YYYY')
    });
  }

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };

  const handleSalesPersonChange = (event) => {
    setSelectedSalesPerson(event.target.value);
  };

  // Loading state
  if (invoicesLoading || piLoading || (isAdmin && salesMembersLoading)) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-4"></div>
          <div className="h-32 bg-gray-300 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-24 bg-gray-300 rounded"></div>
            <div className="h-24 bg-gray-300 rounded"></div>
            <div className="h-24 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="text-blue-600" size={28} />
              Sales Report - {selectedSalesPerson === 'All' ? 'All Sales Team' : selectedSalesPerson}
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive sales overview for {moment(selectedMonth).format('MMMM YYYY')}
              {selectedSalesPerson !== 'All' && ` - ${selectedSalesPerson}`}
            </p>
          </div>
          
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Sales Person Filter - Only show for admins */}
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Users className="text-gray-500" size={20} />
                <select
                  value={selectedSalesPerson}
                  onChange={handleSalesPersonChange}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
                  disabled={salesMembersLoading}
                >
                  <option value="All">All Sales Team</option>
                  {salesMembers.map(member => (
                    <option key={member.id || member._id} value={member.name}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            {/* Month Selector */}
            <div className="flex items-center gap-2">
              <Calendar className="text-gray-500" size={20} />
              <select
                value={selectedMonth}
                onChange={handleMonthChange}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {monthOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-blue-800">
                ₹{totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <DollarSign className="text-blue-600 bg-blue-100 p-2 rounded-full" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Invoices</p>
              <p className="text-2xl font-bold text-green-800">{totalInvoices}</p>
            </div>
            <Calendar className="text-green-600 bg-green-100 p-2 rounded-full" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Total Profit {piError && <span className="text-xs text-orange-600">(Estimated)</span>}
              </p>
              <p className="text-2xl font-bold text-purple-800">
                ₹{totalProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <TrendingUp className="text-purple-600 bg-purple-100 p-2 rounded-full" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Profit Margin {piError && <span className="text-xs text-orange-600">(Estimated)</span>}
              </p>
              <p className="text-2xl font-bold text-orange-800">
                {profitMargin.toFixed(1)}%
              </p>
            </div>
            <Percent className="text-orange-600 bg-orange-100 p-2 rounded-full" size={40} />
          </div>
        </div>
      </div>

      {/* Summary Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Reporting Period</h4>
            <p className="text-sm text-blue-800">
              <strong>Month:</strong> {moment(selectedMonth).format('MMMM YYYY')}
            </p>
            <p className="text-sm text-blue-800">
              <strong>Sales Person:</strong> {selectedSalesPerson}
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="text-sm font-medium text-green-900 mb-2">Data Overview</h4>
            <p className="text-sm text-green-800">
              <strong>Total Records:</strong> {totalItems} invoices
            </p>
            <p className="text-sm text-green-800">
              <strong>Data Status:</strong> {invoicesError ? 'Error loading data' : 'Successfully loaded'}
            </p>
          </div>
        </div>
      </div>

      {/* Sales Invoices Table with Pagination */}
      {invoices.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Sales Invoices ({totalItems} total)
            </h3>
            
            {/* Items per page selector */}
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-600">Show:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-md border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-600">per page</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold">Invoice #</th>
                  <th className="text-left py-3 px-4 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 font-semibold">Customer</th>
                  <th className="text-left py-3 px-4 font-semibold">Salesperson</th>
                  <th className="text-right py-3 px-4 font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {paginatedInvoices.map((invoice, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{invoice.invoice_number || '-'}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {invoice.date ? moment(invoice.date).format('DD MMM YYYY') : '-'}
                    </td>
                    <td className="py-3 px-4">{invoice.customer_name || '-'}</td>
                    <td className="py-3 px-4">{invoice.salesperson_name || '-'}</td>
                    <td className="py-3 px-4 text-right font-semibold">
                      ₹{parseFloat(invoice.total || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} invoices
              </div>
              
              <div className="flex items-center gap-2">
                {/* Previous button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-2 text-sm border rounded-md ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                {/* Next button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* No Data State */}
      {invoices.length === 0 && !invoicesError && (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Sales Data</h3>
          <p className="text-gray-600">
            No invoices found for {moment(selectedMonth).format('MMMM YYYY')}
            {actualPersonName && ` for ${actualPersonName}`}.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Try selecting a different month or check if there are any sales recorded.
          </p>
        </div>
      )}
    </div>
  );
}
