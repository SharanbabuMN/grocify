import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCreditSales } from './services/useCreditSales';
import { useAuth } from '../../context/AuthContext';

const STATUS_CONFIG = {
  APPROVED: { label: 'Approved', bg: '#d1fae5', color: '#065f46', dot: '#10b981' },
  PENDING:  { label: 'Pending',  bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
  REVERSED: { label: 'Reversed', bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  CANCELLED:{ label: 'Cancelled',bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
};

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatCurrency = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.CANCELLED;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: cfg.bg, color: cfg.color,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
};

const EmptyState = ({ hasFilters }) => (
  <div style={{ textAlign: 'center', padding: '64px 24px' }}>
    <div style={{ fontSize: 56, marginBottom: 16 }}>🧾</div>
    <p style={{ fontSize: 18, fontWeight: 600, color: '#111827', margin: '0 0 8px' }}>
      {hasFilters ? 'No results found' : 'No credit sales yet'}
    </p>
    <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 24px' }}>
      {hasFilters ? 'Try adjusting your filters.' : 'Create your first credit invoice to get started.'}
    </p>
    {!hasFilters && (
      <Link to="/credit-sales/new" style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '10px 20px', borderRadius: 8, background: '#4f46e5',
        color: '#fff', fontWeight: 600, fontSize: 14, textDecoration: 'none',
      }}>
        + New Credit Sale
      </Link>
    )}
  </div>
);

const CreditSaleHistory = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', search: '', dateFrom: '', dateTo: '' });

  const activeFilters = { ...filters, page, limit: 15 };
  // Remove empty strings
  Object.keys(activeFilters).forEach(k => !activeFilters[k] && delete activeFilters[k]);

  const { data: result, isLoading, isFetching } = useCreditSales(activeFilters);

  const sales = result?.data || [];
  const meta = result?.meta;
  const hasFilters = !!(filters.status || filters.search || filters.dateFrom || filters.dateTo);

  const handleFilterChange = (key, value) => {
    setFilters(f => ({ ...f, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ status: '', search: '', dateFrom: '', dateTo: '' });
    setPage(1);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#111827', margin: 0 }}>Credit Sales</h1>
            <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>
              {meta ? `${meta.total} invoice${meta.total !== 1 ? 's' : ''} total` : 'All credit invoices'}
            </p>
          </div>
          {hasPermission('CREDIT_SALE_CREATE') && (
            <button
              onClick={() => navigate('/credit-sales/new')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '10px 20px', borderRadius: 8, background: '#4f46e5',
                color: '#fff', fontWeight: 600, fontSize: 14, border: 'none',
                cursor: 'pointer', boxShadow: '0 1px 3px rgba(79,70,229,0.3)',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => e.target.style.background = '#4338ca'}
              onMouseLeave={e => e.target.style.background = '#4f46e5'}
            >
              <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Sale
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div style={{
          background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
          padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end'
        }}>
          {/* Search */}
          <div style={{ flex: '1 1 220px', minWidth: 180 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Search
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>🔍</span>
              <input
                type="text"
                placeholder="Invoice, customer, remarks…"
                value={filters.search}
                onChange={e => handleFilterChange('search', e.target.value)}
                style={{
                  width: '100%', padding: '8px 10px 8px 32px', borderRadius: 8,
                  border: '1px solid #e5e7eb', fontSize: 13, outline: 'none',
                  boxSizing: 'border-box', color: '#111827',
                }}
              />
            </div>
          </div>

          {/* Status */}
          <div style={{ flex: '0 1 160px' }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Status
            </label>
            <select
              value={filters.status}
              onChange={e => handleFilterChange('status', e.target.value)}
              style={{
                width: '100%', padding: '8px 10px', borderRadius: 8,
                border: '1px solid #e5e7eb', fontSize: 13, outline: 'none',
                background: '#fff', color: '#111827', cursor: 'pointer',
              }}
            >
              <option value="">All Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="PENDING">Pending</option>
              <option value="REVERSED">Reversed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Date From */}
          <div style={{ flex: '0 1 160px' }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              From
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={e => handleFilterChange('dateFrom', e.target.value)}
              style={{
                width: '100%', padding: '8px 10px', borderRadius: 8,
                border: '1px solid #e5e7eb', fontSize: 13, outline: 'none',
                background: '#fff', color: '#111827', boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Date To */}
          <div style={{ flex: '0 1 160px' }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              To
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={e => handleFilterChange('dateTo', e.target.value)}
              style={{
                width: '100%', padding: '8px 10px', borderRadius: 8,
                border: '1px solid #e5e7eb', fontSize: 13, outline: 'none',
                background: '#fff', color: '#111827', boxSizing: 'border-box',
              }}
            />
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              style={{
                padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb',
                background: '#fff', color: '#6b7280', fontSize: 13, cursor: 'pointer',
                fontWeight: 500, alignSelf: 'flex-end',
              }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          {isLoading ? (
            <div style={{ padding: '60px 24px', textAlign: 'center', color: '#9ca3af' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
              Loading invoices…
            </div>
          ) : sales.length === 0 ? (
            <EmptyState hasFilters={hasFilters} />
          ) : (
            <>
              {/* Table header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '180px 1fr 1fr 120px 110px 80px',
                padding: '12px 20px',
                borderBottom: '1px solid #f3f4f6',
                background: '#f9fafb',
              }}>
                {['Invoice #', 'Customer', 'Sale Date', 'Total', 'Status', ''].map((h, i) => (
                  <span key={i} style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i === 3 ? 'right' : 'left' }}>
                    {h}
                  </span>
                ))}
              </div>

              {/* Rows */}
              {sales.map((sale, idx) => (
                <div
                  key={sale.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '180px 1fr 1fr 120px 110px 80px',
                    padding: '14px 20px',
                    alignItems: 'center',
                    borderBottom: idx < sales.length - 1 ? '1px solid #f3f4f6' : 'none',
                    transition: 'background 0.15s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onClick={() => navigate(`/credit-sales/${sale.id}`)}
                >
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#4f46e5', fontFamily: 'monospace' }}>
                    {sale.invoiceNumber}
                  </span>
                  <span style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
                    {sale.customer?.name || '—'}
                  </span>
                  <span style={{ fontSize: 13, color: '#6b7280' }}>
                    {formatDate(sale.saleDate)}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', textAlign: 'right' }}>
                    {formatCurrency(sale.total)}
                  </span>
                  <span>
                    <StatusBadge status={sale.status} />
                  </span>
                  <Link
                    to={`/credit-sales/${sale.id}`}
                    onClick={e => e.stopPropagation()}
                    style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, textDecoration: 'none' }}
                  >
                    View →
                  </Link>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
            <span style={{ fontSize: 13, color: '#6b7280' }}>
              Page {meta.page} of {meta.totalPages} · {meta.total} total
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                disabled={page <= 1 || isFetching}
                onClick={() => setPage(p => p - 1)}
                style={{
                  padding: '8px 16px', borderRadius: 8,
                  border: '1px solid #e5e7eb', background: page <= 1 ? '#f9fafb' : '#fff',
                  color: page <= 1 ? '#d1d5db' : '#374151',
                  fontSize: 13, fontWeight: 600, cursor: page <= 1 ? 'not-allowed' : 'pointer',
                }}
              >
                ← Previous
              </button>
              <button
                disabled={page >= meta.totalPages || isFetching}
                onClick={() => setPage(p => p + 1)}
                style={{
                  padding: '8px 16px', borderRadius: 8,
                  border: '1px solid #e5e7eb', background: page >= meta.totalPages ? '#f9fafb' : '#fff',
                  color: page >= meta.totalPages ? '#d1d5db' : '#374151',
                  fontSize: 13, fontWeight: 600, cursor: page >= meta.totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreditSaleHistory;
