import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCreditSale, useReverseCreditSale } from './services/useCreditSales';
import { useAuth } from '../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const STATUS_CONFIG = {
  APPROVED: { label: 'Approved', bg: '#d1fae5', color: '#065f46', dot: '#10b981', border: '#6ee7b7' },
  PENDING:  { label: 'Pending',  bg: '#fef3c7', color: '#92400e', dot: '#f59e0b', border: '#fcd34d' },
  REVERSED: { label: 'Reversed', bg: '#fee2e2', color: '#991b1b', dot: '#ef4444', border: '#fca5a5' },
  CANCELLED:{ label: 'Cancelled',bg: '#f3f4f6', color: '#374151', dot: '#9ca3af', border: '#d1d5db' },
};

const StatusBadge = ({ status, large }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.CANCELLED;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 7,
      padding: large ? '6px 16px' : '4px 12px',
      borderRadius: 20, fontSize: large ? 14 : 12, fontWeight: 700,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
    }}>
      <span style={{ width: large ? 9 : 7, height: large ? 9 : 7, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
};

const InfoRow = ({ label, value, valueStyle }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '7px 0', borderBottom: '1px solid #f3f4f6' }}>
    <span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 600, color: '#111827', textAlign: 'right', ...valueStyle }}>{value}</span>
  </div>
);

const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const { data: sale, isLoading, isError } = useCreditSale(id);
  const reverseMutation = useReverseCreditSale();

  const [showReverseModal, setShowReverseModal] = useState(false);
  const [reverseReason, setReverseReason] = useState('');
  const [reverseError, setReverseError] = useState('');

  const handleReverse = () => {
    setReverseError('');
    reverseMutation.mutate(
      { id: sale.id, reason: reverseReason },
      {
        onSuccess: () => setShowReverseModal(false),
        onError: (err) => setReverseError(err.response?.data?.message || 'Failed to reverse sale.'),
      }
    );
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⏳</div>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Loading invoice…</p>
        </div>
      </div>
    );
  }

  if (isError || !sale) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>❌</div>
          <p style={{ color: '#991b1b', fontSize: 14 }}>Invoice not found or an error occurred.</p>
          <button onClick={() => navigate('/credit-sales')} style={{ marginTop: 16, padding: '8px 20px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            Back to Sales
          </button>
        </div>
      </div>
    );
  }

  const canReverse = sale.status === 'APPROVED' && (hasPermission('CREDIT_SALE_REVERSE') || true);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '32px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Nav */}
        <button
          onClick={() => navigate('/credit-sales')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#6b7280', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 20 }}
        >
          ← Back to Credit Sales
        </button>

        {/* Invoice Header Card */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: 20 }}>

          {/* Invoice banner */}
          <div style={{
            padding: '24px 28px',
            background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
            color: '#fff',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: '#a5b4fc', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Credit Invoice
                </p>
                <h1 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 800, color: '#fff', fontFamily: 'monospace', letterSpacing: 1 }}>
                  {sale.invoiceNumber}
                </h1>
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#c7d2fe' }}>
                  Sale Date: {formatDate(sale.saleDate)} · Created: {formatDateTime(sale.createdAt)}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: 12, color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Amount</p>
                <p style={{ margin: '4px 0 0', fontSize: 36, fontWeight: 800, color: '#fff' }}>{fmt(sale.total)}</p>
                <div style={{ marginTop: 10 }}>
                  <StatusBadge status={sale.status} large />
                </div>
              </div>
            </div>
          </div>

          {/* Customer + Actions */}
          <div style={{ padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, borderBottom: '1px solid #f3f4f6' }}>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Customer</p>
              {sale.customer ? (
                <Link
                  to={`/customers/${sale.customer.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 700, color: '#4f46e5' }}>{sale.customer.name}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#9ca3af' }}>{sale.customer.customerCode} · {sale.customer.phone}</p>
                </Link>
              ) : (
                <p style={{ margin: '4px 0 0', fontSize: 15, color: '#111827' }}>—</p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {sale.customer && (
                <Link
                  to={`/customers/${sale.customer.id}`}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '9px 18px', borderRadius: 8, border: '1.5px solid #e5e7eb',
                    background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  👤 Customer Profile
                </Link>
              )}
              {canReverse && sale.status === 'APPROVED' && (
                <button
                  onClick={() => setShowReverseModal(true)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '9px 18px', borderRadius: 8, border: '1.5px solid #fca5a5',
                    background: '#fff5f5', color: '#dc2626', fontSize: 13, fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ↩ Reverse Sale
                </button>
              )}
            </div>
          </div>

          {/* Remarks */}
          {sale.remarks && (
            <div style={{ padding: '14px 28px', background: '#fffbeb', borderBottom: '1px solid #fef3c7' }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Remarks</p>
              <p style={{ margin: 0, fontSize: 14, color: '#78350f' }}>{sale.remarks}</p>
            </div>
          )}
        </div>

        {/* Override Logs */}
        {sale.overrideLogs?.length > 0 && (
          <div style={{ background: '#fff5f5', borderRadius: 12, border: '1px solid #fca5a5', padding: '16px 20px', marginBottom: 20 }}>
            <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: '#991b1b' }}>⚠️ Credit Override Applied</p>
            {sale.overrideLogs.map(log => (
              <div key={log.id} style={{ fontSize: 13, color: '#7f1d1d' }}>
                Exceeded by <strong>{fmt(log.amountExceeded)}</strong> — Reason: "{log.reason}"
              </div>
            ))}
          </div>
        )}

        {/* Line Items + Financials row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'flex-start' }}>

          {/* Line Items Table */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>
                Line Items <span style={{ color: '#9ca3af', fontWeight: 400 }}>({sale.items?.length || 0})</span>
              </h3>
            </div>
            <div>
              {/* Header row */}
              <div style={{
                display: 'grid', gridTemplateColumns: '2fr 70px 110px 90px 100px',
                padding: '10px 20px', borderBottom: '1px solid #f3f4f6', background: '#f9fafb',
              }}>
                {['Product', 'Qty', 'Unit Price', 'Discount', 'Line Total'].map((h, i) => (
                  <span key={i} style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i > 0 ? 'right' : 'left' }}>
                    {h}
                  </span>
                ))}
              </div>
              {/* Data rows */}
              {sale.items?.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'grid', gridTemplateColumns: '2fr 70px 110px 90px 100px',
                    padding: '12px 20px', alignItems: 'center',
                    borderBottom: idx < sale.items.length - 1 ? '1px solid #f9fafb' : 'none',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{item.productName}</span>
                  <span style={{ fontSize: 13, color: '#6b7280', textAlign: 'right' }}>{item.quantity}</span>
                  <span style={{ fontSize: 13, color: '#6b7280', textAlign: 'right' }}>{fmt(item.unitPrice)}</span>
                  <span style={{ fontSize: 13, color: item.discount > 0 ? '#ef4444' : '#d1d5db', textAlign: 'right' }}>
                    {item.discount > 0 ? `- ${fmt(item.discount)}` : '—'}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', textAlign: 'right' }}>{fmt(item.total)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary Card */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Financial Summary</h3>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <InfoRow label="Subtotal" value={fmt(sale.subtotal)} />
              <InfoRow label="Invoice Discount" value={sale.discount > 0 ? `- ${fmt(sale.discount)}` : '—'} valueStyle={{ color: sale.discount > 0 ? '#ef4444' : '#9ca3af' }} />
              <InfoRow label="Tax" value={sale.tax > 0 ? `+ ${fmt(sale.tax)}` : '—'} valueStyle={{ color: sale.tax > 0 ? '#059669' : '#9ca3af' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0 8px', borderTop: '2px solid #111827', marginTop: 6 }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>Grand Total</span>
                <span style={{ fontSize: 22, fontWeight: 800, color: '#4f46e5' }}>{fmt(sale.total)}</span>
              </div>
            </div>

            {/* Ledger Entry */}
            {sale.ledgerEntry && (
              <div style={{ borderTop: '1px solid #f3f4f6', padding: '14px 20px', background: '#f9fafb' }}>
                <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ledger Entry</p>
                <InfoRow label="Balance Before" value={fmt(sale.ledgerEntry.balanceBefore)} />
                <InfoRow label="Balance After" value={fmt(sale.ledgerEntry.balanceAfter)} valueStyle={{ color: '#4f46e5' }} />
                <div style={{ marginTop: 10 }}>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>
                    {formatDateTime(sale.ledgerEntry.createdAt)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Print hint */}
        <p style={{ fontSize: 12, color: '#d1d5db', textAlign: 'center', marginTop: 24 }}>
          Use browser print (Ctrl+P) to save as PDF invoice
        </p>
      </div>

      {/* ─── Reverse Modal ──────────────────────────────────────────────── */}
      {showReverseModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, padding: 32,
            width: '100%', maxWidth: 460, boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>↩️</div>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111827' }}>Reverse Credit Sale</h3>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#6b7280' }}>
                This will create a reversal entry in the ledger and restore the customer's credit balance.
              </p>
            </div>
            <div style={{ background: '#fef3c7', borderRadius: 10, padding: '12px 14px', marginBottom: 20, fontSize: 13, color: '#92400e' }}>
              <strong>Invoice:</strong> {sale.invoiceNumber} · <strong>Amount:</strong> {fmt(sale.total)}
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
                Reason for Reversal *
              </label>
              <textarea
                rows={3}
                value={reverseReason}
                onChange={e => setReverseReason(e.target.value)}
                placeholder="e.g. Goods returned, Accidental entry…"
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: 8,
                  border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
                  outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: 72,
                }}
              />
              {reverseError && (
                <p style={{ fontSize: 12, color: '#ef4444', margin: '6px 0 0' }}>⚠️ {reverseError}</p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => { setShowReverseModal(false); setReverseReason(''); setReverseError(''); }}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 8,
                  border: '1.5px solid #e5e7eb', background: '#fff',
                  color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReverse}
                disabled={reverseReason.trim().length < 5 || reverseMutation.isPending}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 8, border: 'none',
                  background: reverseReason.trim().length >= 5 ? '#dc2626' : '#d1d5db',
                  color: '#fff', fontSize: 14, fontWeight: 700,
                  cursor: reverseReason.trim().length >= 5 ? 'pointer' : 'not-allowed',
                }}
              >
                {reverseMutation.isPending ? 'Processing…' : '✅ Confirm Reversal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceDetails;
