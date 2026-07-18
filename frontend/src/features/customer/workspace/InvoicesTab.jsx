import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspaceInvoices } from './services/useWorkspace';
import { useAuth } from '../../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const STATUS_CONFIG = {
  APPROVED: { label: 'Approved', bg: '#d1fae5', color: '#065f46', dot: '#10b981' },
  PENDING:  { label: 'Pending',  bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
  REVERSED: { label: 'Reversed', bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  CANCELLED:{ label: 'Cancelled',bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.CANCELLED;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: cfg.bg, color: cfg.color,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
};

const InvoicesTab = ({ customerId, active }) => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data, isLoading, error } = useWorkspaceInvoices(customerId, currentPage, itemsPerPage, active);

  if (isLoading) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⏳ Loading invoices…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        ⚠️ Failed to load invoices.
      </div>
    );
  }

  const invoices = data?.data || [];
  const meta = data?.meta || { totalPages: 1 };

  if (invoices.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '64px 24px',
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
      }}>
        <p style={{ fontSize: 40, margin: '0 0 12px' }}>🧾</p>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No invoices yet</p>
        <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 20px' }}>No credit sales have been created for this customer.</p>
        {hasPermission('CREDIT_SALE_CREATE') && (
          <button
            onClick={() => navigate(`/credit-sales/new?customerId=${customerId}`)}
            style={{
              padding: '9px 20px', borderRadius: 8, border: 'none',
              background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + Create Credit Sale
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
          {meta.total || invoices.length} invoice{(meta.total || invoices.length) !== 1 ? 's' : ''}
        </p>
        {hasPermission('CREDIT_SALE_CREATE') && (
          <button
            onClick={() => navigate(`/credit-sales/new?customerId=${customerId}`)}
            style={{
              padding: '7px 14px', borderRadius: 7, border: '1.5px solid #c7d2fe',
              background: '#eef2ff', color: '#4f46e5', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + New Sale
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '160px 1fr 120px 90px 70px',
          padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['Invoice #', 'Sale Date', 'Total', 'Status', ''].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: i === 2 ? 'right' : 'left',
            }}>
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        {invoices.map((sale, idx) => (
          <div
            key={sale.id}
            style={{
              display: 'grid', gridTemplateColumns: '160px 1fr 120px 90px 70px',
              padding: '13px 20px', alignItems: 'center',
              borderBottom: idx < invoices.length - 1 ? '1px solid #f9fafb' : 'none',
              cursor: 'pointer', transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            onClick={() => navigate(`/credit-sales/${sale.id}`)}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4f46e5', fontFamily: 'monospace' }}>
              {sale.invoiceNumber}
            </span>
            <span style={{ fontSize: 13, color: '#6b7280' }}>
              {formatDate(sale.saleDate || sale.createdAt)}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
              {fmt(sale.total)}
            </span>
            <span>
              <StatusBadge status={sale.status} />
            </span>
            <span style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, textAlign: 'right' }}>
              View →
            </span>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Page {currentPage} of {meta.totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: currentPage === 1 ? '#f9fafb' : '#fff',
                color: currentPage === 1 ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              ← Prev
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, meta.totalPages))}
              disabled={currentPage === meta.totalPages}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: currentPage === meta.totalPages ? '#f9fafb' : '#fff',
                color: currentPage === meta.totalPages ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: currentPage === meta.totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesTab;
