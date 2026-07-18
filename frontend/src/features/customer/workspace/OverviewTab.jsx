import React from 'react';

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

const TIMELINE_CONFIG = {
  CREATION:    { icon: '👤', bg: '#f3f4f6', color: '#374151' },
  CREDIT_SALE: { icon: '🧾', bg: '#eef2ff', color: '#4f46e5' },
  PAYMENT:     { icon: '💳', bg: '#d1fae5', color: '#059669' },
  REMINDER:    { icon: '🔔', bg: '#fef3c7', color: '#d97706' },
  STATUS:      { icon: '⚙️', bg: '#f3f4f6', color: '#6b7280' },
};

const RISK_CONFIG = {
  HIGH:   { bg: '#fee2e2', color: '#991b1b', label: 'High Risk' },
  MEDIUM: { bg: '#fef3c7', color: '#92400e', label: 'Medium Risk' },
  LOW:    { bg: '#d1fae5', color: '#065f46', label: 'Low Risk' },
};

const InfoRow = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
    <span style={{ fontSize: 12, color: '#6b7280' }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{value || '—'}</span>
  </div>
);

const OverviewTab = ({ data }) => {
  const { customer, summary, credit, timeline, analytics } = data;

  const utilizationPct = credit?.utilizationPercent ?? 0;
  const utilizationColor = utilizationPct > 90 ? '#dc2626' : utilizationPct > 70 ? '#d97706' : '#10b981';
  const riskCfg = RISK_CONFIG[analytics?.riskRating] || RISK_CONFIG.LOW;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

      {/* ─── Contact & Account Card ─────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>Contact Details</p>
        </div>
        <div style={{ padding: '14px 20px' }}>
          <InfoRow label="Phone" value={customer.phone} />
          <InfoRow label="Email" value={customer.email} />
          <InfoRow label="Address" value={[customer.addressLine1, customer.city, customer.state].filter(Boolean).join(', ')} />
          <InfoRow label="Postal Code" value={customer.postalCode} />
          <InfoRow label="Registered" value={formatDate(customer.createdAt)} />
          <InfoRow label="Created By" value={customer.createdByName} />
        </div>
      </div>

      {/* ─── Credit Policy Card ────────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>Credit Policy</p>
        </div>
        <div style={{ padding: '16px 20px' }}>
          <InfoRow label="Credit Limit" value={fmt(credit?.creditLimit)} />
          <InfoRow label="Buffer Allowed" value={fmt(credit?.bufferAmount)} />
          <InfoRow label="Max Allowed" value={fmt((credit?.creditLimit || 0) + (credit?.bufferAmount || 0))} />
          <InfoRow label="Outstanding" value={fmt(summary?.outstandingBalance)} />
          <InfoRow label="Payment Terms" value={`${credit?.paymentDeadlineDays || '—'} days`} />

          {/* Utilization bar */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#6b7280' }}>Credit Utilization</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: utilizationColor }}>{utilizationPct.toFixed(0)}%</span>
            </div>
            <div style={{ height: 7, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 4,
                width: `${Math.min(utilizationPct, 100)}%`,
                background: `linear-gradient(90deg, ${utilizationColor}, ${utilizationColor}bb)`,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Financial Health Card ─────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>Financial Health</p>
        </div>
        <div style={{ padding: '16px 20px' }}>
          <InfoRow label="Overdue Amount" value={fmt(summary?.overdueAmount)} />
          <InfoRow label="Overdue Days" value={`${summary?.overdueDays || 0} days`} />
          <InfoRow label="Active Invoices" value={summary?.activeInvoicesCount ?? '—'} />
          <InfoRow label="Collection Status" value={summary?.collectionStatus} />
          <InfoRow label="Available Credit" value={fmt(summary?.availableCredit)} />

          {/* Risk badge */}
          {analytics?.riskRating && (
            <div style={{ marginTop: 14 }}>
              <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Risk Assessment</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  background: riskCfg.bg, color: riskCfg.color,
                }}>
                  {riskCfg.label}
                </span>
                {analytics?.collectionScore != null && (
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
                    {analytics.collectionScore}
                    <span style={{ fontSize: 12, fontWeight: 500, color: '#9ca3af' }}>/100</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Activity Timeline ─────────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>Activity Timeline</p>
        </div>
        <div style={{ padding: '8px 0', maxHeight: 340, overflowY: 'auto' }}>
          {!timeline || timeline.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 28, margin: '0 0 8px' }}>📭</p>
              <p style={{ fontSize: 13, color: '#9ca3af' }}>No activity logged yet.</p>
            </div>
          ) : timeline.map((item, idx) => {
            const cfg = TIMELINE_CONFIG[item.type] || TIMELINE_CONFIG.STATUS;
            return (
              <div key={item.id || idx} style={{
                display: 'flex', gap: 12, padding: '11px 20px',
                position: 'relative',
              }}>
                {/* Connector line */}
                {idx < timeline.length - 1 && (
                  <div style={{
                    position: 'absolute', left: 36, top: 46, bottom: -2,
                    width: 2, background: '#f3f4f6', zIndex: 0,
                  }} />
                )}
                {/* Icon */}
                <div style={{
                  width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                  background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, zIndex: 1,
                }}>
                  {cfg.icon}
                </div>
                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>{item.title}</p>
                  {item.description && (
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6b7280', lineHeight: 1.4 }}>{item.description}</p>
                  )}
                  <p style={{ margin: '3px 0 0', fontSize: 11, color: '#9ca3af' }}>{formatDateTime(item.date)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
