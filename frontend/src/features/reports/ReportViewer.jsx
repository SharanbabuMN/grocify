import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  useCustomerLedgerReport, useOutstandingReport, usePaymentsReport,
  useCreditSalesReport, useCollectionsReport, useTrustLevelsReport, useAuditReport, getExportUrl
} from './services/useReports';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const REPORT_CONFIG = {
  'customer-ledger': {
    title: 'Customer Ledger',
    icon: '📒',
    hook: useCustomerLedgerReport,
    endpoint: 'customer-ledger',
    columns: ['Date', 'Type', 'Reference', 'Amount', 'Balance'],
  },
  'outstanding': {
    title: 'Outstanding Customers',
    icon: '⚠️',
    hook: useOutstandingReport,
    endpoint: 'outstanding',
    columns: ['Customer', 'Trust Level', 'Credit Limit', 'Balance'],
  },
  'payments': {
    title: 'Payment History',
    icon: '💳',
    hook: usePaymentsReport,
    endpoint: 'payments',
    columns: ['Date', 'Receipt No', 'Customer', 'Method', 'Amount'],
  },
  'credit-sales': {
    title: 'Credit Sales',
    icon: '🧾',
    hook: useCreditSalesReport,
    endpoint: 'credit-sales',
    columns: ['Date', 'Invoice No', 'Customer', 'Status', 'Total'],
  },
  'collections': {
    title: 'Collections & Overdue',
    icon: '🔔',
    hook: useCollectionsReport,
    endpoint: 'collections',
    columns: ['Due Date', 'Customer', 'Invoice', 'Status', 'Reminders'],
  },
  'trust-levels': {
    title: 'Trust Level Summary',
    icon: '🏅',
    hook: useTrustLevelsReport,
    endpoint: 'trust-levels',
    columns: ['Name', 'Customers', 'Buffer Users', 'Total Outstanding'],
  },
  'audit': {
    title: 'Audit Logs',
    icon: '🔍',
    hook: useAuditReport,
    endpoint: 'audit',
    columns: ['Date', 'User', 'Action', 'Resource'],
  },
};

const STATUS_COLORS = {
  ACTIVE:   { bg: '#d1fae5', color: '#065f46' },
  OVERDUE:  { bg: '#fee2e2', color: '#991b1b' },
  PAID:     { bg: '#f3f4f6', color: '#374151' },
  OPEN:     { bg: '#eef2ff', color: '#4f46e5' },
  SETTLED:  { bg: '#d1fae5', color: '#065f46' },
};

const renderRow = (item, reportId) => {
  switch (reportId) {
    case 'customer-ledger':
      return (
        <>
          <td style={td}>{formatDate(item.createdAt)}</td>
          <td style={td}>
            <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: item.transactionType === 'CREDIT' ? '#fee2e2' : '#d1fae5', color: item.transactionType === 'CREDIT' ? '#991b1b' : '#065f46' }}>
              {item.transactionType}
            </span>
          </td>
          <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{item.creditSale?.invoiceNumber || item.payment?.paymentNumber || '—'}</td>
          <td style={{ ...td, textAlign: 'right', color: '#dc2626', fontWeight: 700 }}>{fmt(item.amount)}</td>
          <td style={{ ...td, textAlign: 'right', fontWeight: 800, color: '#111827' }}>{fmt(item.balanceAfter)}</td>
        </>
      );
    case 'outstanding':
      return (
        <>
          <td style={td}>
            <p style={{ margin: 0, fontWeight: 700, color: '#111827', fontSize: 13 }}>{item.customer?.name}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>{item.customer?.phone}</p>
          </td>
          <td style={td}>{item.customer?.trustLevel?.name || '—'}</td>
          <td style={td}>{fmt(item.customer?.trustLevel?.creditLimit)}</td>
          <td style={{ ...td, textAlign: 'right', fontWeight: 800, color: '#dc2626' }}>{fmt(item.balance)}</td>
        </>
      );
    case 'payments':
      return (
        <>
          <td style={td}>{formatDate(item.createdAt)}</td>
          <td style={{ ...td, fontFamily: 'monospace', fontSize: 12, color: '#4f46e5' }}>{item.paymentNumber}</td>
          <td style={td}>{item.customer?.name}</td>
          <td style={td}>{item.paymentMethod}</td>
          <td style={{ ...td, textAlign: 'right', fontWeight: 800, color: '#059669' }}>{fmt(item.amount)}</td>
        </>
      );
    case 'credit-sales':
      return (
        <>
          <td style={td}>{formatDate(item.createdAt)}</td>
          <td style={{ ...td, fontFamily: 'monospace', fontSize: 12, color: '#4f46e5' }}>{item.invoiceNumber}</td>
          <td style={td}>{item.customer?.name}</td>
          <td style={td}>
            <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, ...(STATUS_COLORS[item.status] || { bg: '#f3f4f6', color: '#374151' }) }}>
              {item.status}
            </span>
          </td>
          <td style={{ ...td, textAlign: 'right', fontWeight: 700 }}>{fmt(item.total)}</td>
        </>
      );
    case 'collections':
      return (
        <>
          <td style={{ ...td, color: '#dc2626', fontWeight: 700 }}>{formatDate(item.dueDate)}</td>
          <td style={td}>{item.customer?.name}</td>
          <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{item.sale?.invoiceNumber}</td>
          <td style={td}>
            <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, ...(STATUS_COLORS[item.status] || { bg: '#f3f4f6', color: '#374151' }) }}>
              {item.status}
            </span>
          </td>
          <td style={{ ...td, textAlign: 'right' }}>{item._count?.reminders || 0}</td>
        </>
      );
    case 'trust-levels':
      return (
        <>
          <td style={{ ...td, fontWeight: 700 }}>{item.name}</td>
          <td style={td}>{item.customerCount}</td>
          <td style={td}>{item.bufferUsageCount}</td>
          <td style={{ ...td, textAlign: 'right', fontWeight: 800, color: '#dc2626' }}>{fmt(item.totalOutstanding)}</td>
        </>
      );
    case 'audit':
      return (
        <>
          <td style={{ ...td, fontSize: 12 }}>{formatDateTime(item.createdAt)}</td>
          <td style={td}>{item.user?.name}</td>
          <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{item.action}</td>
          <td style={td}>{item.resourceType}</td>
        </>
      );
    default:
      return null;
  }
};

const th = {
  padding: '10px 16px', fontSize: 11, fontWeight: 700, color: '#9ca3af',
  textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left',
  background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
};

const td = { padding: '12px 16px', fontSize: 13, color: '#374151', verticalAlign: 'middle' };

const ReportViewer = () => {
  const { reportId } = useParams();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});

  const config = REPORT_CONFIG[reportId];
  if (!config) {
    return (
      <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⚠️ Report not found. <Link to="/reports" style={{ color: '#4f46e5' }}>← Back to Reports</Link>
      </div>
    );
  }

  const { data, isLoading, error } = config.hook({ page, limit: 50, ...filters });

  const tableData = data?.entries || data?.accounts || data?.payments || data?.sales ||
                    data?.collections || data?.logs || (Array.isArray(data) ? data : []);

  const totalPages = data?.total ? Math.ceil(data.total / 50) : 1;

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1200, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>
            <Link to="/reports" style={{ color: '#9ca3af', textDecoration: 'none' }}>Reports</Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <span style={{ color: '#111827', fontWeight: 600 }}>{config.title}</span>
          </nav>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>
            {config.icon} {config.title}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9ca3af' }}>
            Generated on {new Date().toLocaleString('en-IN')}
            {data?.total != null && ` · ${data.total} records`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => window.open(getExportUrl(config.endpoint, filters), '_blank')}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
          >
            ⬇ Export CSV
          </button>
          <button
            onClick={() => window.print()}
            style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            🖨 Print / PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {config.columns.map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={config.columns.length} style={{ ...td, textAlign: 'center', color: '#9ca3af', padding: '48px' }}>
                    ⏳ Loading…
                  </td>
                </tr>
              )}
              {error && (
                <tr>
                  <td colSpan={config.columns.length} style={{ ...td, textAlign: 'center', color: '#dc2626', padding: '48px' }}>
                    ⚠️ Failed to load report data.
                  </td>
                </tr>
              )}
              {!isLoading && !error && tableData.length === 0 && (
                <tr>
                  <td colSpan={config.columns.length} style={{ ...td, textAlign: 'center', color: '#9ca3af', padding: '48px' }}>
                    No records found for this report.
                  </td>
                </tr>
              )}
              {!isLoading && tableData.map((item, i) => (
                <tr
                  key={item.id || i}
                  style={{ borderTop: '1px solid #f9fafb', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {renderRow(item, reportId)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Page {page} of {totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              disabled={page === 1} onClick={() => setPage(p => p - 1)}
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: page === 1 ? '#f9fafb' : '#fff', color: page === 1 ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
            >← Prev</button>
            <button
              disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: page >= totalPages ? '#f9fafb' : '#fff', color: page >= totalPages ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}
            >Next →</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportViewer;
