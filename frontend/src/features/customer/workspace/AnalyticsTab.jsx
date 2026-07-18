import React from 'react';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const RISK_CONFIG = {
  HIGH:   { bg: '#fee2e2', color: '#991b1b', label: 'High Risk',   barColor: '#ef4444' },
  MEDIUM: { bg: '#fef3c7', color: '#92400e', label: 'Medium Risk', barColor: '#f59e0b' },
  LOW:    { bg: '#d1fae5', color: '#065f46', label: 'Low Risk',    barColor: '#10b981' },
};

const MetricBar = ({ label, value, max = 100, color }) => {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#111827' }}>{value}{max === 100 ? '%' : ''}</span>
      </div>
      <div style={{ height: 8, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 4,
          background: `linear-gradient(90deg, ${color}, ${color}bb)`,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
};

const StatCard = ({ label, value, sub, valueColor = '#111827' }) => (
  <div style={{
    background: '#f9fafb', borderRadius: 10, border: '1px solid #f3f4f6',
    padding: '14px 16px',
  }}>
    <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
    <p style={{ margin: '6px 0 0', fontSize: 22, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{value}</p>
    {sub && <p style={{ margin: '3px 0 0', fontSize: 11, color: '#9ca3af' }}>{sub}</p>}
  </div>
);

const AnalyticsTab = ({ data }) => {
  const { analytics, credit, customer } = data;

  if (!analytics) {
    return (
      <div style={{ padding: '48px 24px', textAlign: 'center', background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb' }}>
        <p style={{ fontSize: 28, margin: '0 0 10px' }}>📊</p>
        <p style={{ fontSize: 14, color: '#6b7280' }}>Analytics data not available for this customer yet.</p>
      </div>
    );
  }

  const riskCfg = RISK_CONFIG[analytics.riskRating] || RISK_CONFIG.LOW;
  const utilPct = credit?.utilizationPercent ?? 0;
  const utilColor = utilPct > 90 ? '#ef4444' : utilPct > 70 ? '#f59e0b' : '#10b981';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ─── KPI Cards ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <StatCard
          label="Total Credit Given"
          value={fmt(analytics.totalCreditGiven)}
          sub="Lifetime sales"
        />
        <StatCard
          label="Total Collected (CLV)"
          value={fmt(analytics.totalPayments)}
          valueColor="#059669"
          sub="All-time payments"
        />
        <StatCard
          label="Highest Outstanding"
          value={fmt(analytics.highestOutstanding)}
          valueColor="#dc2626"
          sub="Peak balance"
        />
        <StatCard
          label="Avg Invoice Size"
          value={fmt(analytics.averageInvoiceSize)}
          sub="Per credit sale"
        />
      </div>

      {/* ─── Performance + Risk ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Performance Metrics */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 700, color: '#111827' }}>Performance Metrics</p>

          <MetricBar
            label="Collection Success Rate"
            value={analytics.collectionSuccessRate ?? 0}
            max={100}
            color="#10b981"
          />
          <MetricBar
            label="Credit Utilization"
            value={utilPct}
            max={100}
            color={utilColor}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
            <div style={{ background: '#f9fafb', borderRadius: 10, border: '1px solid #f3f4f6', padding: '12px 14px' }}>
              <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase' }}>Avg Payment Delay</p>
              <p style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 800, color: '#111827' }}>
                {analytics.averagePaymentDays ?? 0}
                <span style={{ fontSize: 12, fontWeight: 500, color: '#9ca3af' }}> days</span>
              </p>
            </div>
            <div style={{ background: '#f9fafb', borderRadius: 10, border: '1px solid #f3f4f6', padding: '12px 14px' }}>
              <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase' }}>Buffer Used</p>
              <p style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 800, color: '#7c3aed' }}>
                {analytics.numberOfOverrides ?? 0}
                <span style={{ fontSize: 12, fontWeight: 500, color: '#9ca3af' }}> times</span>
              </p>
            </div>
          </div>
        </div>

        {/* Risk & Health */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 700, color: '#111827' }}>Risk & Account Health</p>

          {/* Risk score hero */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 16px', borderRadius: 10,
            background: riskCfg.bg, marginBottom: 16,
          }}>
            <div>
              <p style={{ margin: 0, fontSize: 11, color: riskCfg.color, fontWeight: 700, textTransform: 'uppercase' }}>Risk Rating</p>
              <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 800, color: riskCfg.color }}>{riskCfg.label}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: 11, color: riskCfg.color, fontWeight: 700, textTransform: 'uppercase' }}>Score</p>
              <p style={{ margin: '2px 0 0', fontSize: 28, fontWeight: 900, color: riskCfg.color, lineHeight: 1 }}>
                {analytics.collectionScore}
                <span style={{ fontSize: 14, fontWeight: 600 }}>/100</span>
              </p>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Account Status', value: customer?.status },
              { label: 'Late Payments', value: `${analytics.latePaymentCount ?? 0} times` },
              { label: 'Trust Tier', value: customer?.trustLevelName || '—' },
              { label: 'Available Credit', value: fmt(credit?.availableCredit) },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid #f9fafb' }}>
                <span style={{ fontSize: 12, color: '#6b7280' }}>{label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsTab;
