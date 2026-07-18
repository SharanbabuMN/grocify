import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCustomers } from '../customer/services/useCustomers';
import { useCustomerCreditSummary, useCreateCreditSale } from './services/useCreditSales';

// ─── Utility ─────────────────────────────────────────────────────────────────

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const today = () => new Date().toISOString().split('T')[0];

// ─── Credit Meter Component ───────────────────────────────────────────────────

const CreditMeter = ({ summary, saleTotal }) => {
  if (!summary) return null;

  const { currentBalance, creditLimit, bufferAmount, availableCredit } = summary;
  const maxCredit = creditLimit + bufferAmount;
  const projectedBalance = currentBalance + saleTotal;
  const projectedAvailable = maxCredit - projectedBalance;

  let statusColor = '#10b981';
  let statusBg = '#d1fae5';
  let statusText = 'Within credit limit';
  let statusIcon = '✅';

  if (projectedBalance > creditLimit && projectedBalance <= maxCredit) {
    statusColor = '#f59e0b';
    statusBg = '#fef3c7';
    statusText = 'Using buffer zone';
    statusIcon = '⚠️';
  } else if (projectedBalance > maxCredit) {
    statusColor = '#ef4444';
    statusBg = '#fee2e2';
    statusText = 'Exceeds maximum limit';
    statusIcon = '🚫';
  }

  const usedPct = Math.min(100, (projectedBalance / maxCredit) * 100);

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Current Balance', value: fmt(currentBalance), color: '#374151' },
          { label: 'Credit Limit', value: fmt(creditLimit), color: '#374151' },
          { label: 'Buffer Amount', value: fmt(bufferAmount), color: '#6b7280' },
          { label: 'Available Credit', value: fmt(availableCredit), color: '#10b981', bold: true },
        ].map(r => (
          <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#6b7280' }}>{r.label}</span>
            <span style={{ fontSize: 13, fontWeight: r.bold ? 700 : 500, color: r.color }}>{r.value}</span>
          </div>
        ))}
      </div>

      {/* Credit utilization bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ height: 8, borderRadius: 6, background: '#f3f4f6', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 6,
            width: `${usedPct}%`,
            background: projectedBalance > maxCredit ? '#ef4444' : projectedBalance > creditLimit ? '#f59e0b' : '#10b981',
            transition: 'width 0.4s ease',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: 11, color: '#9ca3af' }}>₹0</span>
          <span style={{ fontSize: 11, color: '#9ca3af' }}>{fmt(maxCredit)}</span>
        </div>
      </div>

      {saleTotal > 0 && (
        <div style={{ padding: '12px 14px', borderRadius: 10, background: statusBg, border: `1px solid ${statusColor}40` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>This Sale</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{fmt(saleTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>After Sale Balance</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: statusColor }}>{fmt(projectedBalance)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${statusColor}30`, paddingTop: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>Remaining Credit</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: statusColor }}>
              {projectedAvailable <= 0 ? '—' : fmt(projectedAvailable)}
            </span>
          </div>
          <p style={{ fontSize: 11, fontWeight: 600, color: statusColor, margin: '8px 0 0', textAlign: 'center' }}>
            {statusIcon} {statusText}
          </p>
        </div>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const CreditSaleScreen = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [customerSearch, setCustomerSearch] = useState('');
  const [saleDate, setSaleDate] = useState(today());
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState([{ productName: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [overrideModal, setOverrideModal] = useState({ show: false, reason: '', errorData: null });
  const [formError, setFormError] = useState('');

  const { data: customersResponse } = useCustomers({ limit: 500 });
  const customers = customersResponse?.data || [];

  const filteredCustomers = useMemo(() => {
    if (!customerSearch) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter(c =>
      c.name.toLowerCase().includes(q) || c.customerCode?.toLowerCase().includes(q) || c.phone?.includes(q)
    );
  }, [customers, customerSearch]);

  const selectedCustomer = customers.find(c => c.id === customerId);
  const { data: creditSummary, isLoading: isSummaryLoading, error: summaryError } = useCustomerCreditSummary(customerId);
  const createSaleMutation = useCreateCreditSale();

  // ─── Calculations ─────────────────────────────────────────────────────────

  const itemsSubtotal = useMemo(() =>
    items.reduce((acc, item) => {
      const lineTotal = (Number(item.quantity) * Number(item.unitPrice)) - Number(item.discount || 0);
      return acc + Math.max(0, lineTotal);
    }, 0),
    [items]
  );

  const subtotal = itemsSubtotal;
  const invoiceDiscount = Number(discount);
  const invoiceTax = Number(tax);
  const total = Math.max(0, subtotal - invoiceDiscount + invoiceTax);

  // ─── Item Handlers ────────────────────────────────────────────────────────

  const addItem = useCallback(() =>
    setItems(prev => [...prev, { productName: '', quantity: 1, unitPrice: 0, discount: 0 }])
  , []);

  const removeItem = useCallback((idx) =>
    setItems(prev => prev.filter((_, i) => i !== idx))
  , []);

  const updateItem = useCallback((idx, field, value) =>
    setItems(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    })
  , []);

  // ─── Submit ───────────────────────────────────────────────────────────────

  const canExceedLimit = creditSummary && (creditSummary.currentBalance + total) > (creditSummary.creditLimit + creditSummary.bufferAmount);

  const submitSale = (overrideReason = undefined) => {
    setFormError('');
    const payload = {
      customerId,
      saleDate: new Date(saleDate).toISOString(),
      items: items.map(i => ({
        productName: i.productName.trim(),
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        discount: Number(i.discount || 0),
      })),
      discount: invoiceDiscount,
      tax: invoiceTax,
      remarks: remarks.trim() || undefined,
      overrideReason,
    };

    createSaleMutation.mutate(payload, {
      onSuccess: (data) => {
        setOverrideModal({ show: false, reason: '', errorData: null });
        navigate(`/credit-sales/${data.id}`);
      },
      onError: (error) => {
        const resp = error.response?.data;
        if (error.response?.status === 403 && resp?.data?.requiredAction === 'OVERRIDE') {
          setOverrideModal({ show: true, reason: '', errorData: resp.data });
        } else {
          setFormError(resp?.message || 'Failed to create credit sale. Please try again.');
        }
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitSale();
  };

  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: 8,
    border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
    outline: 'none', boxSizing: 'border-box', background: '#fff',
  };

  const labelStyle = {
    display: 'block', fontSize: 12, fontWeight: 600, color: '#374151',
    marginBottom: 6, letterSpacing: '0.01em',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <button
            onClick={() => navigate('/credit-sales')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#6b7280', fontSize: 13, cursor: 'pointer', padding: 0, marginBottom: 12 }}
          >
            ← Back to Credit Sales
          </button>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#111827', margin: 0 }}>New Credit Sale</h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>Create a credit invoice for a customer</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>

            {/* ─── Left Column ─ Main Form ──────────────────────────────────── */}
            <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Section: Customer & Date */}
              <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                  <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Sale Details</h2>
                </div>
                <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {/* Customer selector */}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Customer *</label>
                    <input
                      type="text"
                      placeholder="Search by name, code, or phone…"
                      value={customerSearch}
                      onChange={e => setCustomerSearch(e.target.value)}
                      style={{ ...inputStyle, marginBottom: 6 }}
                    />
                    {customerSearch && (
                      <div style={{ border: '1px solid #e5e7eb', borderRadius: 8, overflow: 'hidden', maxHeight: 180, overflowY: 'auto' }}>
                        {filteredCustomers.length === 0 ? (
                          <div style={{ padding: '10px 14px', fontSize: 13, color: '#9ca3af' }}>No customers found</div>
                        ) : filteredCustomers.slice(0, 8).map(c => (
                          <div
                            key={c.id}
                            onClick={() => { setCustomerId(c.id); setCustomerSearch(''); }}
                            style={{
                              padding: '10px 14px', cursor: 'pointer',
                              background: customerId === c.id ? '#eef2ff' : '#fff',
                              borderBottom: '1px solid #f3f4f6',
                              fontSize: 13, color: '#111827',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
                            onMouseLeave={e => e.currentTarget.style.background = customerId === c.id ? '#eef2ff' : '#fff'}
                          >
                            <span style={{ fontWeight: 600 }}>{c.name}</span>
                            <span style={{ color: '#9ca3af', marginLeft: 8, fontSize: 12 }}>{c.customerCode}</span>
                            <span style={{ color: '#9ca3af', marginLeft: 8, fontSize: 12 }}>{c.phone}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {selectedCustomer && !customerSearch && (
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px', background: '#eef2ff', borderRadius: 8,
                        border: '1.5px solid #c7d2fe',
                      }}>
                        <div>
                          <span style={{ fontWeight: 700, color: '#3730a3', fontSize: 14 }}>{selectedCustomer.name}</span>
                          <span style={{ color: '#818cf8', marginLeft: 8, fontSize: 12 }}>{selectedCustomer.customerCode}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setCustomerId(''); setCustomerSearch(''); }}
                          style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: 18, padding: 0 }}
                        >
                          ×
                        </button>
                      </div>
                    )}
                    {!customerId && !customerSearch && (
                      <p style={{ fontSize: 12, color: '#9ca3af', margin: '6px 0 0' }}>Select a customer to load their credit details</p>
                    )}
                  </div>

                  {/* Sale Date */}
                  <div>
                    <label style={labelStyle}>Sale Date *</label>
                    <input
                      type="date"
                      value={saleDate}
                      onChange={e => setSaleDate(e.target.value)}
                      required
                      max={today()}
                      style={inputStyle}
                    />
                  </div>

                  {/* Remarks */}
                  <div>
                    <label style={labelStyle}>Remarks</label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={e => setRemarks(e.target.value)}
                      placeholder="Optional note…"
                      maxLength={500}
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* Section: Line Items */}
              <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Line Items</h2>
                  <button
                    type="button"
                    onClick={addItem}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '6px 12px', borderRadius: 7, border: '1.5px solid #c7d2fe',
                      background: '#eef2ff', color: '#4f46e5', fontSize: 12, fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    + Add Item
                  </button>
                </div>

                <div style={{ padding: '0 20px' }}>
                  {/* Column headers */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: '2fr 80px 110px 100px 100px 36px',
                    padding: '10px 0', borderBottom: '1px solid #f3f4f6', gap: 8,
                  }}>
                    {['Product', 'Qty', 'Unit Price', 'Discount', 'Line Total', ''].map((h, i) => (
                      <span key={i} style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i >= 3 ? 'right' : 'left' }}>
                        {h}
                      </span>
                    ))}
                  </div>

                  {items.map((item, idx) => {
                    const lineTotal = Math.max(0, (Number(item.quantity) * Number(item.unitPrice)) - Number(item.discount || 0));
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'grid', gridTemplateColumns: '2fr 80px 110px 100px 100px 36px',
                          padding: '10px 0', gap: 8, alignItems: 'center',
                          borderBottom: idx < items.length - 1 ? '1px solid #f9fafb' : 'none',
                        }}
                      >
                        <input
                          type="text"
                          required
                          placeholder="Product name"
                          value={item.productName}
                          onChange={e => updateItem(idx, 'productName', e.target.value)}
                          style={{ ...inputStyle, fontSize: 13 }}
                        />
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.quantity}
                          onChange={e => updateItem(idx, 'quantity', e.target.value)}
                          style={{ ...inputStyle, textAlign: 'right', fontSize: 13 }}
                        />
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={item.unitPrice || ''}
                          onChange={e => updateItem(idx, 'unitPrice', e.target.value)}
                          style={{ ...inputStyle, textAlign: 'right', fontSize: 13 }}
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={item.discount || ''}
                          onChange={e => updateItem(idx, 'discount', e.target.value)}
                          style={{ ...inputStyle, textAlign: 'right', fontSize: 13 }}
                        />
                        <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#111827' }}>
                          {fmt(lineTotal)}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={items.length <= 1}
                          style={{
                            width: 28, height: 28, borderRadius: 6,
                            border: '1px solid #fee2e2', background: items.length > 1 ? '#fff5f5' : '#f9fafb',
                            color: items.length > 1 ? '#ef4444' : '#d1d5db',
                            cursor: items.length > 1 ? 'pointer' : 'not-allowed',
                            fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}

                  {/* Summary section */}
                  <div style={{ borderTop: '2px solid #f3f4f6', padding: '14px 0 16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                      <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: '#6b7280' }}>Items Subtotal</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#374151', minWidth: 90, textAlign: 'right' }}>{fmt(subtotal)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 13, color: '#6b7280' }}>Invoice Discount</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={discount || ''}
                            onChange={e => setDiscount(e.target.value)}
                            placeholder="0.00"
                            style={{ ...inputStyle, width: 90, padding: '5px 8px', fontSize: 13 }}
                          />
                        </div>
                        <span style={{ fontSize: 13, color: '#ef4444', fontWeight: 600, minWidth: 90, textAlign: 'right' }}>
                          {invoiceDiscount > 0 ? `- ${fmt(invoiceDiscount)}` : '—'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 13, color: '#6b7280' }}>Tax</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={tax || ''}
                            onChange={e => setTax(e.target.value)}
                            placeholder="0.00"
                            style={{ ...inputStyle, width: 90, padding: '5px 8px', fontSize: 13 }}
                          />
                        </div>
                        <span style={{ fontSize: 13, color: '#059669', fontWeight: 600, minWidth: 90, textAlign: 'right' }}>
                          {invoiceTax > 0 ? `+ ${fmt(invoiceTax)}` : '—'}
                        </span>
                      </div>
                      <div style={{
                        display: 'flex', gap: 40, alignItems: 'center',
                        borderTop: '2px solid #111827', paddingTop: 10, marginTop: 4,
                      }}>
                        <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Grand Total</span>
                        <span style={{ fontSize: 20, fontWeight: 800, color: '#4f46e5', minWidth: 90, textAlign: 'right' }}>
                          {fmt(total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error */}
              {formError && (
                <div style={{ padding: '12px 16px', borderRadius: 8, background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', fontSize: 13 }}>
                  ⚠️ {formError}
                </div>
              )}

              {/* Submit */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => navigate('/credit-sales')}
                  style={{
                    padding: '11px 22px', borderRadius: 8, border: '1.5px solid #e5e7eb',
                    background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createSaleMutation.isPending ||
                    !customerId ||
                    total <= 0 ||
                    items.length === 0 ||
                    canExceedLimit
                  }
                  style={{
                    padding: '11px 28px', borderRadius: 8, border: 'none',
                    background: (!customerId || total <= 0 || canExceedLimit) ? '#d1d5db' : '#4f46e5',
                    color: (!customerId || total <= 0 || canExceedLimit) ? '#9ca3af' : '#fff',
                    fontSize: 14, fontWeight: 700, cursor: (!customerId || total <= 0 || canExceedLimit || createSaleMutation.isPending) ? 'not-allowed' : 'pointer',
                    boxShadow: (!customerId || total <= 0 || canExceedLimit) ? 'none' : '0 2px 8px rgba(79,70,229,0.35)',
                    transition: 'all 0.2s',
                  }}
                >
                  {createSaleMutation.isPending ? '⏳ Processing…' : '✅ Complete Sale'}
                </button>
              </div>
            </div>

            {/* ─── Right Column ─ Credit Sidebar ───────────────────────────── */}
            <div style={{ width: 300, flexShrink: 0 }}>
              <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', position: 'sticky', top: 24 }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                  <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Credit Validation</h2>
                </div>
                <div style={{ padding: 20 }}>
                  {!customerId ? (
                    <div style={{ textAlign: 'center', padding: '24px 0' }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>👤</div>
                      <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>Select a customer to view their credit limits</p>
                    </div>
                  ) : isSummaryLoading ? (
                    <div style={{ textAlign: 'center', padding: '24px 0', color: '#9ca3af', fontSize: 13 }}>
                      ⏳ Loading account…
                    </div>
                  ) : summaryError ? (
                    <div style={{ padding: '12px 14px', borderRadius: 8, background: '#fee2e2', color: '#991b1b', fontSize: 13 }}>
                      ⚠️ Account not found. Customer may not be fully initialized.
                    </div>
                  ) : (
                    <>
                      {/* Customer Card */}
                      {selectedCustomer && (
                        <div style={{
                          padding: '12px 14px', borderRadius: 10, background: '#eef2ff',
                          border: '1.5px solid #c7d2fe', marginBottom: 16,
                        }}>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#3730a3' }}>{selectedCustomer.name}</p>
                          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#818cf8' }}>
                            {selectedCustomer.customerCode} · {creditSummary?.trustLevel?.name}
                          </p>
                        </div>
                      )}
                      <CreditMeter summary={creditSummary} saleTotal={total} />
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* ─── Override Modal ──────────────────────────────────────────────── */}
      {overrideModal.show && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }}>
          <div style={{
            background: '#fff', borderRadius: 16, padding: 32,
            width: '100%', maxWidth: 480, boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>🔓</div>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111827' }}>Owner Override Required</h3>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#6b7280' }}>
                This sale exceeds maximum credit by{' '}
                <strong style={{ color: '#ef4444' }}>
                  {fmt(overrideModal.errorData?.amountExceeded)}
                </strong>
              </p>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Override Reason *</label>
              <textarea
                rows={3}
                value={overrideModal.reason}
                onChange={e => setOverrideModal(m => ({ ...m, reason: e.target.value }))}
                placeholder="Provide a business justification for this override…"
                style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => setOverrideModal({ show: false, reason: '', errorData: null })}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 8, border: '1.5px solid #e5e7eb',
                  background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => submitSale(overrideModal.reason)}
                disabled={overrideModal.reason.trim().length < 5 || createSaleMutation.isPending}
                style={{
                  flex: 1, padding: '11px 0', borderRadius: 8, border: 'none',
                  background: overrideModal.reason.trim().length >= 5 ? '#ef4444' : '#d1d5db',
                  color: '#fff', fontSize: 14, fontWeight: 700,
                  cursor: overrideModal.reason.trim().length >= 5 ? 'pointer' : 'not-allowed',
                }}
              >
                {createSaleMutation.isPending ? 'Processing…' : 'Approve Override'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreditSaleScreen;
