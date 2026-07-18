import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePayments } from './services/usePayments';
import { useAuth } from '../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const METHOD_CONFIG = {
  CASH:   { bg: '#d1fae5', color: '#065f46', label: 'Cash' },
  UPI:    { bg: '#eef2ff', color: '#4f46e5', label: 'UPI' },
  NEFT:   { bg: '#fef3c7', color: '#92400e', label: 'NEFT' },
  IMPS:   { bg: '#fef3c7', color: '#92400e', label: 'IMPS' },
  CHEQUE: { bg: '#f3f4f6', color: '#374151', label: 'Cheque' },
  RTGS:   { bg: '#fce7f3', color: '#9d174d', label: 'RTGS' },
};

const STATUS_CONFIG = {
  SUCCESS:  { bg: '#d1fae5', color: '#065f46' },
  PENDING:  { bg: '#fef3c7', color: '#92400e' },
  FAILED:   { bg: '#fee2e2', color: '#991b1b' },
  REFUNDED: { bg: '#f3f4f6', color: '#374151' },
};

const PaymentList = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [page, setPage] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('');

  const { data: result, isLoading } = usePayments({ page, limit: 10, paymentMethod });

  const payments = result?.data || [];
  const meta = result?.meta;

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Payments</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            {meta?.total != null ? `${meta.total} total payments` : 'All payment receipts'}
          </p>
        </div>
        {hasPermission('PAYMENT_CREATE') && (
          <button
            onClick={() => navigate('/payments/new')}
            style={{
              padding: '9px 18px', borderRadius: 9, border: 'none',
              background: '#059669', color: '#fff', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(5,150,105,0.25)',
            }}
          >
            + Record Payment
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
        padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>Filter by Method:</span>
        {['', 'CASH', 'UPI', 'NEFT', 'IMPS', 'RTGS', 'CHEQUE'].map(method => {
          const isActive = paymentMethod === method;
          const cfg = METHOD_CONFIG[method] || { bg: '#f3f4f6', color: '#374151', label: 'All' };
          return (
            <button
              key={method}
              onClick={() => { setPaymentMethod(method); setPage(1); }}
              style={{
                padding: '5px 12px', borderRadius: 20, border: 'none',
                background: isActive ? (method ? cfg.bg : '#1e1b4b') : '#f3f4f6',
                color: isActive ? (method ? cfg.color : '#fff') : '#6b7280',
                fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {method ? cfg.label : 'All'}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '48px 2fr 150px 100px 130px 90px 60px',
          padding: '11px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['', 'Customer', 'Date', 'Amount', 'Method', 'Status', ''].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: h === 'Amount' ? 'right' : 'left',
            }}>
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} style={{ height: 60, borderBottom: '1px solid #f9fafb', background: i % 2 ? '#fafafa' : '#fff' }} />
          ))
        ) : payments.length === 0 ? (
          <div style={{ padding: '64px 24px', textAlign: 'center' }}>
            <p style={{ fontSize: 36, margin: '0 0 12px' }}>💳</p>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No payments found</p>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>
              {paymentMethod ? `No ${paymentMethod} payments found. Try a different filter.` : 'No payments have been recorded yet.'}
            </p>
          </div>
        ) : payments.map((payment, idx) => {
          const ini = initials(payment.customer?.name || '?');
          const methodCfg = METHOD_CONFIG[payment.paymentMethod] || { bg: '#f3f4f6', color: '#374151', label: payment.paymentMethod };
          const statusCfg = STATUS_CONFIG[payment.paymentStatus] || STATUS_CONFIG.PENDING;

          return (
            <div
              key={payment.id}
              style={{
                display: 'grid', gridTemplateColumns: '48px 2fr 150px 100px 130px 90px 60px',
                padding: '13px 20px', alignItems: 'center',
                borderBottom: idx < payments.length - 1 ? '1px solid #f9fafb' : 'none',
                cursor: 'pointer', transition: 'background 0.12s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onClick={() => navigate(`/payments/${payment.id}`)}
            >
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #059669, #10b981)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#fff',
              }}>
                {ini}
              </div>

              {/* Customer */}
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>
                  {payment.customer?.name || '—'}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>
                  {payment.paymentNumber}
                </p>
              </div>

              <span style={{ fontSize: 12, color: '#6b7280' }}>
                {formatDate(payment.createdAt)}
              </span>

              <span style={{ textAlign: 'right', fontSize: 14, fontWeight: 800, color: '#059669', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(payment.amount)}
              </span>

              <span style={{
                display: 'inline-block', padding: '3px 9px', borderRadius: 6,
                fontSize: 11, fontWeight: 700,
                background: methodCfg.bg, color: methodCfg.color,
              }}>
                {methodCfg.label}
              </span>

              <span style={{
                display: 'inline-block', padding: '3px 9px', borderRadius: 20,
                fontSize: 11, fontWeight: 700,
                background: statusCfg.bg, color: statusCfg.color,
              }}>
                {payment.paymentStatus}
              </span>

              <span style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, textAlign: 'right' }}>
                Receipt →
              </span>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Page {page} of {meta.totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              disabled={page === 1} onClick={() => setPage(p => p - 1)}
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: page === 1 ? '#f9fafb' : '#fff', color: page === 1 ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
            >← Prev</button>
            <button
              disabled={page === meta.totalPages} onClick={() => setPage(p => p + 1)}
              style={{ padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb', background: page === meta.totalPages ? '#f9fafb' : '#fff', color: page === meta.totalPages ? '#d1d5db' : '#374151', fontSize: 12, fontWeight: 600, cursor: page === meta.totalPages ? 'not-allowed' : 'pointer' }}
            >Next →</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentList;
