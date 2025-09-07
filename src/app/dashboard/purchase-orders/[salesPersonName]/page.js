'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Loader from '@/components/custom/ui/Loader';
import PopoverDropdown from '@/components/custom/ui/PopoverDropdown';
import { Search, SortDesc, ExternalLink, Filter } from 'lucide-react';
import { useGetCrmPurchaseOrdersQuery, useGetSalesMembersQuery, useGetSalesMeQuery } from '@/redux/features/api/zohoApi';
import { useParams } from 'next/navigation';
import CustomTable from '../../components/custom/CustomTable';
import PurchaseOrderViewDrawer from './PurchaseOrderViewDrawer';

// simple debounce hook
function useDebouncedValue(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const statusColor = {
  open: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-200 text-gray-700',
  billed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  draft: 'bg-gray-100 text-gray-600',
};

const StatusPill = ({ status }) => {
  const cls = statusColor[(status || '').toLowerCase()] || 'bg-gray-100 text-gray-700';
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${cls}`}>
      {status || '-'}
    </span>
  );
};

const fmtMoney = (n) =>
  Number.isFinite(Number(n))
    ? Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
    : '₹0';

const fmtDate = (d) => {
  const t = d ? new Date(d).getTime() : NaN;
  return Number.isNaN(t)
    ? '-'
    : new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function PurchaseOrdersPage() {
  const params = useParams();

  const { data: me } = useGetSalesMeQuery();
  const isAdmin = !!me?.isAdmin || me?.role === "admin";

  const salesPersonParam = isAdmin ? decodeURIComponent(params?.salesPersonName || '').trim() : me?.name;

  // month filter like dashboard -> send `${month}-01`
  const now = new Date();
  const initMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState(initMonth);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('Newest');
  const [sortField, setSortField] = useState('date'); // date, vendor_name, salesperson_name, amount, purchaseorder_number
  const [viewPOId, setViewPOId] = useState(null);
  
  // Advanced filtering states
  const [statusFilter, setStatusFilter] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all'); // all, low, medium, high

  const debouncedSearch = useDebouncedValue(searchQuery, 400);

  /* ===== Sales team dropdown (same as Invoices) ===== */
  const TEAM_LIMIT = 10000;
  const { data: teamData, isLoading: teamLoading, isFetching: teamFetching } = useGetSalesMembersQuery(
    { page: 1, limit: TEAM_LIMIT },
    { refetchOnMountOrArgChange: true }
  );

  const teamRows =
    teamData?.items ||
    teamData?.list ||
    teamData?.data ||
    teamData?.results ||
    teamData?.members ||
    [];

  // salesperson selection: store ID; compute name; "all" = no filter
  const [personId, setPersonId] = useState('all');

  // only apply URL param once (don't override user changes later)
  const didApplyUrlPerson = useRef(false);
  useEffect(() => {
    if (didApplyUrlPerson.current) return;
    if (!teamRows?.length) return;
    if (!salesPersonParam) return;

    const match = teamRows.find(
      (m) => (m?.name || '').toLowerCase() === salesPersonParam.toLowerCase()
    );
    if (match?._id) {
      setPersonId(match._id);
      didApplyUrlPerson.current = true;
    } else {
      // no match -> keep "all" and do not try again
      didApplyUrlPerson.current = true;
    }
  }, [teamRows, salesPersonParam]);

  // keep personId valid if team changes (but don't fight user)
  useEffect(() => {
    if (!teamRows.length || personId === 'all') return;
    if (!teamRows.some((m) => m._id === personId)) {
      setPersonId('all');
    }
  }, [teamRows, personId]);

  const personName = useMemo(() => {
    if (personId === 'all') return '';
    const person = teamRows.find((p) => p._id === personId);
    return person?.name ?? '';
  }, [personId, teamRows]);

  // Debug logging for personName filtering (can be removed in production)
  useEffect(() => {
    if (isAdmin && process.env.NODE_ENV === 'development') {
      console.log('🔍 Purchase Order Filter Debug:', {
        personId,
        personName,
        teamRowsCount: teamRows.length,
        selectedPerson: teamRows.find((p) => p._id === personId),
        debouncedSearch,
        statusFilter,
        sortField,
        sortOption
      });
    }
  }, [personId, personName, teamRows, debouncedSearch, statusFilter, sortField, sortOption, isAdmin]);

  /* ===== Purchase Orders query (include personName only when not "All") ===== */
  const queryParams = useMemo(() => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
      date: `${month}-01`, // Backend expects YYYY-MM-01 format for month filtering
    };
    
    // Add optional filters only if they have values
    if (debouncedSearch && debouncedSearch.trim()) {
      params.search = debouncedSearch.trim();
    }
    
    // Admin users can filter by personName when selected, non-admin users automatically get their own data
    if (isAdmin && personName && personName.trim()) {
      params.personName = personName.trim();
    }
    
    if (statusFilter && statusFilter !== 'all') {
      params.status = statusFilter;
    }
    
    if (sortField && sortOption) {
      params.sortBy = sortField;
      params.sortOrder = sortOption === 'Newest' ? 'desc' : 'asc';
    }
    
    // Debug logging for API call (can be removed in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('📡 CRM PO API Query Params:', params);
    }
    
    return params;
  }, [currentPage, itemsPerPage, debouncedSearch, month, personName, statusFilter, sortField, sortOption, isAdmin]);

  const { data, isLoading, isFetching, error } = useGetCrmPurchaseOrdersQuery(queryParams);

  // Backend /api/purchaseorders (CRM) returns: { list, meta: {page, limit, total, pages}, raw }
  // Map from correct structure per backend spec
  const purchaseOrders = data?.list ?? data?.raw?.data ?? data?.items ?? [];
  const meta = data?.meta;
  const totalKnown = meta?.total ?? data?.raw?.total ?? purchaseOrders.length;
  const totalPages = meta?.pages ?? 
    Math.max(1, Math.ceil((totalKnown || 0) / (itemsPerPage || 1)));

  // Debug logging for API response and filtering
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && data) {
      console.log('📊 Purchase Order API Response Debug:', {
        fullResponse: data,
        purchaseOrdersCount: purchaseOrders.length,
        meta,
        statusFilter,
        sampleStatuses: purchaseOrders.slice(0, 5).map(po => ({ id: po._id || po.purchaseorder_id, status: po.status })),
        uniqueStatuses: [...new Set(purchaseOrders.map(po => po.status))],
      });
    }
  }, [data, purchaseOrders, meta, statusFilter]);

  // Apply ONLY client-side amount filtering (since backend doesn't support this yet)
  // Backend handles all other sorting and filtering
  const filteredRows = useMemo(() => {
    if (amountFilter === 'all') return purchaseOrders;
    
    const filtered = purchaseOrders.filter(row => {
      const amount = Number(row.total) || 0;
      switch (amountFilter) {
        case 'low': return amount < 50000;
        case 'medium': return amount >= 50000 && amount < 200000;
        case 'high': return amount >= 200000;
        default: return true;
      }
    });

    // Debug logging for client-side filtering
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Client-side Amount Filter Debug:', {
        amountFilter,
        originalCount: purchaseOrders.length,
        filteredCount: filtered.length,
        statusFilter,
        sampleFiltered: filtered.slice(0, 3).map(po => ({ 
          id: po._id || po.purchaseorder_id, 
          status: po.status, 
          amount: po.total 
        }))
      });
    }

    return filtered;
  }, [purchaseOrders, amountFilter]);

  const cf = (row, key) => row?.custom_field_hash?.[key] ?? row?.[key] ?? '-';

  // Function to handle column header clicks for sorting
  const handleSort = (field) => {
    if (sortField === field) {
      // Toggle between Newest/Oldest if same field
      setSortOption(sortOption === 'Newest' ? 'Oldest' : 'Newest');
    } else {
      // New field, start with Newest
      setSortField(field);
      setSortOption('Newest');
    }
    setCurrentPage(1);
  };

  // Sort indicator component
  const SortIndicator = ({ field }) => {
    if (sortField !== field) return null;
    return (
      <span className="ml-1 text-[#3E57A7]">
        {sortOption === 'Newest' ? '↓' : '↑'}
      </span>
    );
  };

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      className: 'w-16 text-center text-gray-700',
      render: (_row, idx) => {
        const page = Number(currentPage) || 1;
        const perPage = Number(itemsPerPage) || 0;

        // if idx isn't passed, fall back to finding it in the current data array
        const safeIdx =
          Number.isFinite(idx) ? idx : Math.max(0, filteredRows.indexOf(_row));

        return (page - 1) * perPage + safeIdx + 1;
      },
    },

    {
      key: 'purchaseorder_number',
      label: (
        <button 
          onClick={() => handleSort('purchaseorder_number')} 
          className="flex items-center hover:text-[#3E57A7] cursor-pointer"
        >
          PO # <SortIndicator field="purchaseorder_number" />
        </button>
      ),
      className: 'whitespace-nowrap',
      render: (row) => (
        <span className="font-medium text-gray-900">{row.purchaseorder_number || '-'}</span>
      ),
    },
    { 
      key: 'date', 
      label: (
        <button 
          onClick={() => handleSort('date')} 
          className="flex items-center hover:text-[#3E57A7] cursor-pointer"
        >
          Date <SortIndicator field="date" />
        </button>
      ), 
      render: (row) => <span className="text-gray-700">{fmtDate(row.date)}</span> 
    },
    { 
      key: 'vendor_name', 
      label: (
        <button 
          onClick={() => handleSort('vendor_name')} 
          className="flex items-center hover:text-[#3E57A7] cursor-pointer"
        >
          Vendor <SortIndicator field="vendor_name" />
        </button>
      ), 
      render: (row) => row.vendor_name || '-' 
    },
    { 
      key: 'salesperson_name', 
      label: (
        <button 
          onClick={() => handleSort('salesperson_name')} 
          className="flex items-center hover:text-[#3E57A7] cursor-pointer"
        >
          Salesperson <SortIndicator field="salesperson_name" />
        </button>
      ), 
      render: (row) => cf(row, 'cf_sales_person') || row.salesperson_name || '-' 
    },
    {
      key: 'total',
      label: (
        <button 
          onClick={() => handleSort('amount')} 
          className="flex items-center hover:text-[#3E57A7] cursor-pointer ml-auto"
        >
          Amount (₹) <SortIndicator field="amount" />
        </button>
      ),
      headerClassName: 'text-right',
      className: 'text-right font-semibold text-gray-900 whitespace-nowrap',
      render: (row) => fmtMoney(row.total),
    },
    { 
      key: 'status', 
      label: 'Status', 
      render: (row) => <StatusPill status={row.status} /> 
    },
    {
      key: 'reference',
      label: 'Reference',
      render: (row) =>
        cf(row, 'cf_proforma_invoice_number') !== '-'
          ? cf(row, 'cf_proforma_invoice_number')
          : (row.reference_number || '-'),
    },
  ];

  // reset to page 1 on search/month/person change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, month, personId, statusFilter, amountFilter, sortField]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div className="mb-3 md:mb-0">
          <h1 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
            Purchase Orders — {isAdmin ? (personName || (salesPersonParam || 'All')) : 'My Purchase Orders'}
            <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-md text-sm">
              {totalKnown}
            </span>
            {!isAdmin && (
              <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-md text-xs">
                Your Data
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Home &gt; <span className="text-blue-900 font-semibold">Purchase Orders</span>
            {!isAdmin && <span className="ml-2 text-blue-600 font-medium">(Filtered to your purchase orders)</span>}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Top row - Search and primary filters */}
        <div className="flex flex-col p-4 md:flex-row border-b border-gray-200 justify-between items-center gap-4">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute top-3 left-3 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search by PO #, vendor, reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Month filter */}
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">Month</label>
              <input
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7]"
              />
            </div>

            {/* Salesperson dropdown */}
            {isAdmin && (
              <div className="flex flex-col">
                <label className="text-xs text-gray-500 mb-1">Sales Member</label>
                <select
                  value={personId}
                  onChange={(e) => setPersonId(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7] min-w-[150px]"
                >
                  <option value="all">📊 All Members</option>
                  {teamRows.map((m) => (
                    <option key={m._id} value={m._id}>
                      👤 {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Bottom row - Advanced filters and sorting */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Amount Range Filter */}
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">Amount Range</label>
              <select
                value={amountFilter}
                onChange={(e) => setAmountFilter(e.target.value)}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7]"
              >
                <option value="all">All Amounts</option>
                <option value="low">₹0 - ₹50K</option>
                <option value="medium">₹50K - ₹2L</option>
                <option value="high">₹2L+</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7]"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="open">Open</option>
                <option value="approved">Approved</option>
                <option value="billed">Billed</option>
                <option value="closed">Closed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            {(searchQuery || (isAdmin && personId !== 'all') || statusFilter !== 'all' || amountFilter !== 'all' || sortField !== 'date' || sortOption !== 'Newest') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  if (isAdmin) setPersonId('all'); // Only reset for admin
                  setStatusFilter('all');
                  setAmountFilter('all');
                  setSortField('date');
                  setSortOption('Newest');
                  setCurrentPage(1);
                }}
                className="mt-5 px-3 py-2 text-sm text-[#3E57A7] border border-[#3E57A7] rounded-md hover:bg-[#3E57A7]/5 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Unified Sort Field */}
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">Sort By</label>
              <select
                value={`${sortField}-${sortOption.toLowerCase()}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortField(field);
                  setSortOption(order === 'newest' ? 'Newest' : 'Oldest');
                  setCurrentPage(1);
                }}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3E57A7]/20 focus:border-[#3E57A7] min-w-[160px]"
              >
                <option value="date-newest">📅 Date (Newest)</option>
                <option value="date-oldest">📅 Date (Oldest)</option>
                <option value="vendor_name-newest">🏪 Vendor (A-Z)</option>
                <option value="vendor_name-oldest">🏪 Vendor (Z-A)</option>
                <option value="salesperson_name-newest">👨‍💼 Salesperson (A-Z)</option>
                <option value="salesperson_name-oldest">👨‍💼 Salesperson (Z-A)</option>
                <option value="amount-newest">💰 Amount (High-Low)</option>
                <option value="amount-oldest">💰 Amount (Low-High)</option>
                <option value="purchaseorder_number-newest">🧾 PO # (High-Low)</option>
                <option value="purchaseorder_number-oldest">🧾 PO # (Low-High)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter summary */}
        {(searchQuery || (isAdmin && personId !== 'all') || statusFilter !== 'all' || amountFilter !== 'all') && (
          <div className="px-4 py-2 bg-blue-50 border-t border-gray-200 text-sm text-gray-600">
            <span className="font-medium">Active filters:</span>
            {searchQuery && <span className="ml-2 text-[#3E57A7]">Search: "{searchQuery}"</span>}
            {isAdmin && personId !== 'all' && <span className="ml-2 text-[#3E57A7]">Member: {personName}</span>}
            {statusFilter !== 'all' && <span className="ml-2 text-[#3E57A7]">Status: {statusFilter}</span>}
            {amountFilter !== 'all' && <span className="ml-2 text-[#3E57A7]">Amount: {amountFilter}</span>}
            {!isAdmin && <span className="ml-2 text-blue-600">Showing only your purchase orders</span>}
          </div>
        )}
      </div>

      {/* Table */}
      <CustomTable
        title=""
        columns={columns}
        data={filteredRows}
        actions={['view']}
        actionIcons={{ view: <ExternalLink size={16} /> }}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalKnown}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onLimitChange={(limit) => {
          setItemsPerPage(limit);
          setCurrentPage(1);
        }}
        onRowClick={(row) => setViewPOId(row._id || row.purchaseorder_id)}
        onViewClick={(row) => setViewPOId(row._id || row.purchaseorder_id)}
        emptyMessage={error ? 'Failed to load purchase orders' : 'No purchase orders found for this selection.'}
      />

      {(isLoading || isFetching || teamLoading || teamFetching) && <Loader />}
      {error && (
        <div className="mt-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-200">
          {error?.data?.message || 'Failed to load purchase orders'}
        </div>
      )}

      {/* Drawer */}
      {viewPOId && (
        <PurchaseOrderViewDrawer
          purchaseOrderId={viewPOId}
          onClose={() => setViewPOId(null)}
        />
      )}
    </div>
  );
}
