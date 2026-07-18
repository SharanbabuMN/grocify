import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useCustomers } from '../customer/services/useCustomers';
import { useAccount } from '../ledger/services/useAccount';
import { useCreatePayment } from './services/usePayments';

const METHOD_OPTIONS = [
  { value: 'CASH',   label: '💵 Cash' },
  { value: 'UPI',    label: '📱 UPI' },
  { value: 'NEFT',   label: '🏦 NEFT' },
  { value: 'IMPS',   label: '⚡ IMPS' },
  { value: 'RTGS',   label: '🔁 RTGS' },
  { value: 'CHEQUE', label: '📄 Cheque' },
];

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: 8,
  border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
  outline: 'none', boxSizing: 'border-box', background: '#fff',
};

const FieldLabel = ({ children, required }) => (
  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
    {children}
    {required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
  </label>
);

const ManualPaymentForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [customerId, setCustomerId]           = useState(searchParams.get('customerId') || '');
  const [amount, setAmount]                   = useState('');
  const [paymentMethod, setPaymentMethod]     = useState('CASH');
  const [paymentReference, setPaymentReference] = useState('');
  const [remarks, setRemarks]                 = useState('');

  const { data: customersResponse } = useCustomers({ limit: 500, status: 'ACTIVE' });
  const customers = customersResponse?.data || [];

  const { data: account, isLoading: loadingAccount } = useAccount(customerId);
  const createMutation = useCreatePayment();

  const outstanding = account ? Number(account.metrics?.currentBalance ?? account.balance ?? 0) : 0;
  const parsedAmount = Number(amount);
  const isOverpayment = parsedAmount > outstanding && outstanding > 0;
  const isValid = customerId && parsedAmount > 0 && !isOverpayment;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    createMutation.mutate(
      { customerId, amount: parsedAmount, paymentMethod, paymentReference, remarks },
      {
        onSuccess: (data) => navigate(`/payments/${data.id}`),
        onError: (err) => alert(err.response?.data?.message || 'Failed to record payment'),
      }
    );
  };

  const isSaving = createMutation.isPending || createMutation.isLoading;

  // Find selected customer name
  const selectedCustomer = customers.find(c => c.id === customerId);

  return (
    <div style={{ padding: '24px 28px', maxWidth: 640, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
          <Link to="/payments" style={{ color: '#9ca3af', textDecoration: 'none' }}>Payments</Link>
          <span style={{ margin: '0 8px' }}>›</span>
          <span style={{ color: '#111827', fontWeight: 600 }}>Record Payment</span>
        </nav>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Record Payment</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
          Log a payment received from a customer against their outstanding balance.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ─── Customer Select ─────────────────────────────────── */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '20px 22px' }}>
            <p style={{ margin: '0 0 14px', fontSize: 12, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Customer
            </p>
            <FieldLabel required>Select Customer</FieldLabel>
            <select
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
              required
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
            >
              <option value="">Choose a customer…</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.customerCode})</option>
              ))}
            </select>

            {/* Outstanding balance callout */}
            {customerId && !loadingAccount && account && (
              <div style={{
                marginTop: 12, padding: '12px 14px', borderRadius: 10,
                background: outstanding > 0 ? '#fff7ed' : '#d1fae5',
                border: `1.5px solid ${outstanding > 0 ? '#fed7aa' : '#a7f3d0'}`,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: 12, color: outstanding > 0 ? '#92400e' : '#065f46', fontWeight: 600 }}>
                  {selectedCustomer?.name}'s Outstanding Balance
                </span>
                <span style={{ fontSize: 20, fontWeight: 900, color: outstanding > 0 ? '#dc2626' : '#059669', fontVariantNumeric: 'tabular-nums' }}>
                  ₹{outstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
            {customerId && loadingAccount && (
              <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 8 }}>⏳ Loading balance…</p>
            )}
          </div>

          {/* ─── Payment Details ─────────────────────────────────── */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '20px 22px' }}>
            <p style={{ margin: '0 0 14px', fontSize: 12, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Payment Details
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Amount */}
              <div>
                <FieldLabel required>Payment Amount</FieldLabel>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>₹</span>
                  <input
                    type="number" min="0.01" step="0.01"
                    value={amount} onChange={e => setAmount(e.target.value)}
                    placeholder="0.00" required
                    style={{
                      ...inputStyle,
                      paddingLeft: 28,
                      borderColor: isOverpayment ? '#fca5a5' : '#e5e7eb',
                      background: isOverpayment ? '#fff5f5' : '#fff',
                    }}
                    onFocus={e => e.target.style.borderColor = isOverpayment ? '#fca5a5' : '#6366f1'}
                    onBlur={e => e.target.style.borderColor = isOverpayment ? '#fca5a5' : '#e5e7eb'}
                  />
                </div>
                {isOverpayment && (
                  <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0', fontWeight: 600 }}>
                    ⚠️ Exceeds outstanding balance of ₹{outstanding.toFixed(2)}
                  </p>
                )}
              </div>

              {/* Method */}
              <div>
                <FieldLabel required>Payment Method</FieldLabel>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                >
                  {METHOD_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Reference */}
              <div style={{ gridColumn: '1 / 3' }}>
                <FieldLabel>Reference / Transaction ID</FieldLabel>
                <input
                  type="text" value={paymentReference}
                  onChange={e => setPaymentReference(e.target.value)}
                  placeholder={paymentMethod === 'UPI' ? 'UPI Transaction ID' : paymentMethod === 'CHEQUE' ? 'Cheque Number' : 'Optional'}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>

              {/* Remarks */}
              <div style={{ gridColumn: '1 / 3' }}>
                <FieldLabel>Remarks</FieldLabel>
                <textarea
                  value={remarks} onChange={e => setRemarks(e.target.value)}
                  rows={2} placeholder="Optional notes about this payment"
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>
          </div>

          {/* ─── Actions ─────────────────────────────────────────── */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button
              type="button" onClick={() => navigate('/payments')}
              style={{ padding: '10px 20px', borderRadius: 9, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit" disabled={isSaving || !isValid}
              style={{
                padding: '10px 24px', borderRadius: 9, border: 'none',
                background: (isSaving || !isValid) ? '#a7f3d0' : '#059669',
                color: '#fff', fontSize: 13, fontWeight: 700,
                cursor: (isSaving || !isValid) ? 'not-allowed' : 'pointer',
                boxShadow: (isSaving || !isValid) ? 'none' : '0 2px 8px rgba(5,150,105,0.25)',
              }}
            >
              {isSaving ? '⏳ Processing…' : '✓ Record Payment'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ManualPaymentForm;
