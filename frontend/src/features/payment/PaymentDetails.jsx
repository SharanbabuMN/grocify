import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePayment, useRefundPayment } from './services/usePayments';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const METHOD_CONFIG = {
  CASH:   { bg: '#d1fae5', color: '#065f46', icon: '💵' },
  UPI:    { bg: '#eef2ff', color: '#4f46e5', icon: '📱' },
  NEFT:   { bg: '#fef3c7', color: '#92400e', icon: '🏦' },
  IMPS:   { bg: '#fef3c7', color: '#92400e', icon: '⚡' },
  RTGS:   { bg: '#fce7f3', color: '#9d174d', icon: '🔁' },
  CHEQUE: { bg: '#f3f4f6', color: '#374151', icon: '📄' },
};

const STATUS_CONFIG = {
  SUCCESS:  { bg: '#d1fae5', color: '#065f46', label: '✓ Successful' },
  REFUNDED: { bg: '#f3f4f6', color: '#374151', label: '↩ Refunded' },
  PENDING:  { bg: '#fef3c7', color: '#92400e', label: '◷ Pending' },
  FAILED:   { bg: '#fee2e2', color: '#991b1b', label: '✗ Failed' },
};

const InfoRow = ({ label, value, mono }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '9px 0', borderBottom: '1px solid #f3f4f6' }}>
    <span style={{ fontSize: 12, color: '#6b7280' }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 600, color: '#111827', fontFamily: mono ? 'monospace' : 'inherit' }}>
      {value || '—'}
    </span>
  </div>
);

const PaymentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = usePayment(id);
  const refundMutation = useRefundPayment();
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');

  if (isLoading) {
    return (
      <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⏳ Loading receipt…
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: '64px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        ⚠️ Payment not found.
      </div>
    );
  }

  const { payment, ledgerEntry } = data;
  const methodCfg = METHOD_CONFIG[payment.paymentMethod] || { bg: '#f3f4f6', color: '#374151', icon: '💳' };
  const statusCfg = STATUS_CONFIG[payment.paymentStatus] || STATUS_CONFIG.PENDING;

  const handleRefund = () => {
    refundMutation.mutate(
      { id: payment.id, reason: refundReason },
      {
        onSuccess: () => setShowRefundModal(false),
        onError: (err) => alert(err.response?.data?.message || 'Failed to refund payment'),
      }
    );
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: 720, margin: '0 auto' }}>

      {/* Breadcrumb */}
      <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 16 }}>
        <Link to="/payments" style={{ color: '#9ca3af', textDecoration: 'none' }}>Payments</Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#111827', fontWeight: 600, fontFamily: 'monospace' }}>
          {payment.paymentNumber}
        </span>
      </nav>

      {/* Receipt Card */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>

        {/* Header strip */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          padding: '24px 28px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Payment Receipt
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)', fontFamily: 'monospace' }}>
              {payment.paymentNumber}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 32, fontWeight: 900, color: '#fff', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
              {fmt(payment.amount)}
            </p>
            <span style={{
              display: 'inline-block', marginTop: 8, padding: '4px 12px', borderRadius: 20,
              fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.2)', color: '#fff',
            }}>
              {statusCfg.label}
            </span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 28px' }}>

          {/* Payment method badge */}
          <div style={{ marginBottom: 20 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8,
              fontSize: 13, fontWeight: 700, background: methodCfg.bg, color: methodCfg.color,
            }}>
              {methodCfg.icon} {payment.paymentMethod}
            </span>
          </div>

          <InfoRow label="Date & Time" value={formatDateTime(payment.createdAt)} />
          <InfoRow
            label="Customer"
            value={
              <Link
                to={`/customers/${payment.customer?.id}`}
                style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 700 }}
              >
                {payment.customer?.name} ({payment.customer?.customerCode})
              </Link>
            }
          />
          <InfoRow label="Received By" value={payment.receiver?.name || 'System'} />
          {payment.paymentReference && (
            <InfoRow label="Reference / Txn ID" value={payment.paymentReference} mono />
          )}
          {payment.remarks && (
            <InfoRow label="Remarks" value={payment.remarks} />
          )}
        </div>

        {/* Ledger impact strip */}
        {ledgerEntry && (
          <div style={{
            margin: '0 28px 20px', padding: '14px 16px', borderRadius: 10,
            background: '#f9fafb', border: '1px solid #f3f4f6',
          }}>
            <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Ledger Impact
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: '#6b7280' }}>Outstanding Before</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(ledgerEntry.balanceBefore)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#111827', fontWeight: 700 }}>Remaining Outstanding</span>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#059669', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(ledgerEntry.balanceAfter)}
              </span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{
          padding: '14px 28px', borderTop: '1px solid #f3f4f6',
          display: 'flex', justifyContent: 'flex-end', gap: 10, background: '#fafafa',
        }}>
          {payment.paymentStatus === 'SUCCESS' && (
            <button
              onClick={() => setShowRefundModal(true)}
              style={{
                padding: '8px 16px', borderRadius: 8, border: '1.5px solid #fca5a5',
                background: '#fff', color: '#dc2626', fontSize: 13, fontWeight: 700, cursor: 'pointer',
              }}
            >
              ↩ Refund
            </button>
          )}
          <button
            onClick={() => window.print()}
            style={{
              padding: '8px 16px', borderRadius: 8, border: '1.5px solid #e5e7eb',
              background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            🖨 Print
          </button>
          <button
            onClick={() => navigate(`/customers/${payment.customer?.id}`)}
            style={{
              padding: '8px 16px', borderRadius: 8, border: 'none',
              background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            View Customer →
          </button>
        </div>
      </div>

      {/* ─── Refund Modal ────────────────────────────────────────── */}
      {showRefundModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
          onClick={e => e.target === e.currentTarget && setShowRefundModal(false)}
        >
          <div style={{
            background: '#fff', borderRadius: 16, maxWidth: 440, width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)', overflow: 'hidden',
          }}>
            <div style={{ padding: '20px 22px', borderBottom: '1px solid #f3f4f6', background: '#fff5f5' }}>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#dc2626' }}>↩ Refund Payment</p>
              <p style={{ margin: '3px 0 0', fontSize: 13, color: '#6b7280' }}>
                This will restore {fmt(payment.amount)} to the customer's outstanding balance.
              </p>
            </div>
            <div style={{ padding: '20px 22px' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
                Reason for Refund <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                rows={3}
                value={refundReason}
                onChange={e => setRefundReason(e.target.value)}
                placeholder="e.g. Bounced cheque, Customer request, Duplicate payment…"
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 8,
                  border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none',
                  boxSizing: 'border-box', resize: 'vertical', lineHeight: 1.5,
                }}
                onFocus={e => e.target.style.borderColor = '#dc2626'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
              <p style={{ fontSize: 11, color: '#9ca3af', margin: '6px 0 0' }}>
                Minimum 5 characters required.
              </p>
            </div>
            <div style={{
              padding: '14px 22px', borderTop: '1px solid #f3f4f6', background: '#fafafa',
              display: 'flex', justifyContent: 'flex-end', gap: 10,
            }}>
              <button
                onClick={() => setShowRefundModal(false)}
                style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                disabled={refundReason.length < 5 || refundMutation.isPending || refundMutation.isLoading}
                style={{
                  padding: '9px 18px', borderRadius: 8, border: 'none',
                  background: (refundReason.length < 5 || refundMutation.isPending) ? '#fca5a5' : '#dc2626',
                  color: '#fff', fontSize: 13, fontWeight: 700,
                  cursor: (refundReason.length < 5 || refundMutation.isPending) ? 'not-allowed' : 'pointer',
                }}
              >
                {refundMutation.isPending ? '⏳ Processing…' : 'Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentDetails;
