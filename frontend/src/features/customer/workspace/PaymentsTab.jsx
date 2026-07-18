import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspacePayments } from './services/useWorkspace';
import { useAuth } from '../../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const METHOD_CONFIG = {
  CASH:      { label: 'Cash',     bg: '#d1fae5', color: '#065f46' },
  UPI:       { label: 'UPI',      bg: '#eef2ff', color: '#4f46e5' },
  NEFT:      { label: 'NEFT',     bg: '#fef3c7', color: '#92400e' },
  IMPS:      { label: 'IMPS',     bg: '#fef3c7', color: '#92400e' },
  CHEQUE:    { label: 'Cheque',   bg: '#f3f4f6', color: '#374151' },
  RTGS:      { label: 'RTGS',     bg: '#fce7f3', color: '#9d174d' },
};

const MethodBadge = ({ method }) => {
  const cfg = METHOD_CONFIG[method] || { label: method, bg: '#f3f4f6', color: '#374151' };
  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px', borderRadius: 6,
      fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color,
    }}>
      {cfg.label}
    </span>
  );
};

const PaymentsTab = ({ customerId, active }) => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data, isLoading, error } = useWorkspacePayments(customerId, currentPage, itemsPerPage, active);

  if (isLoading) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⏳ Loading payments…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        ⚠️ Failed to load payments.
      </div>
    );
  }

  const payments = data?.data || [];
  const meta = data?.meta || { totalPages: 1 };

  if (payments.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '64px 24px',
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
      }}>
        <p style={{ fontSize: 36, margin: '0 0 12px' }}>💳</p>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No payments recorded</p>
        <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 20px' }}>
          No payments have been recorded for this customer yet.
        </p>
        {hasPermission('PAYMENT_CREATE') && (
          <button
            onClick={() => navigate(`/payments/new?customerId=${customerId}`)}
            style={{
              padding: '9px 20px', borderRadius: 8, border: 'none',
              background: '#059669', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + Record Payment
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
          {meta.total || payments.length} payment{(meta.total || payments.length) !== 1 ? 's' : ''}
        </p>
        {hasPermission('PAYMENT_CREATE') && (
          <button
            onClick={() => navigate(`/payments/new?customerId=${customerId}`)}
            style={{
              padding: '7px 14px', borderRadius: 7, border: '1.5px solid #a7f3d0',
              background: '#d1fae5', color: '#065f46', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + Record Payment
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '140px 1fr 110px 90px 130px 80px',
          padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['Receipt #', 'Date', 'Amount', 'Method', 'Reference', ''].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: h === 'Amount' ? 'right' : 'left',
            }}>
              {h}
            </span>
          ))}
        </div>

        {/* Data rows */}
        {payments.map((pay, idx) => (
          <div
            key={pay.id}
            style={{
              display: 'grid', gridTemplateColumns: '140px 1fr 110px 90px 130px 80px',
              padding: '13px 20px', alignItems: 'center',
              borderBottom: idx < payments.length - 1 ? '1px solid #f9fafb' : 'none',
              cursor: 'pointer', transition: 'background 0.12s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            onClick={() => navigate(`/payments/${pay.id}`)}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: '#059669', fontFamily: 'monospace' }}>
              {pay.receiptNumber ? `#${pay.receiptNumber}` : '—'}
            </span>
            <span style={{ fontSize: 13, color: '#6b7280' }}>{formatDateTime(pay.date)}</span>
            <span style={{ textAlign: 'right', fontSize: 14, fontWeight: 800, color: '#059669', fontVariantNumeric: 'tabular-nums' }}>
              {fmt(pay.amount)}
            </span>
            <MethodBadge method={pay.mode || pay.paymentMethod} />
            <span style={{ fontSize: 12, color: '#6b7280', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {pay.referenceNumber || pay.paymentReference || '—'}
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
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: currentPage === 1 ? '#f9fafb' : '#fff', color: currentPage === 1 ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              ← Prev
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, meta.totalPages))}
              disabled={currentPage === meta.totalPages}
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: currentPage === meta.totalPages ? '#f9fafb' : '#fff', color: currentPage === meta.totalPages ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: currentPage === meta.totalPages ? 'not-allowed' : 'pointer' }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsTab;
