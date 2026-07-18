import React from 'react';
import { useDashboardSummary } from './services/useDashboard';
import { useNavigate } from 'react-router-dom';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const MetricCard = ({ icon, label, value, sub, valueColor = '#111827', trend, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
      padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10,
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'box-shadow 0.15s, transform 0.15s',
    }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'none'; }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      {trend !== undefined && (
        <span style={{
          fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
          background: trend >= 0 ? '#d1fae5' : '#fee2e2',
          color: trend >= 0 ? '#065f46' : '#991b1b',
        }}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 800, color: valueColor, margin: '4px 0 0', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: '#9ca3af', margin: '4px 0 0' }}>{sub}</p>}
    </div>
  </div>
);

const KPIGrid = () => {
  const { data, isLoading } = useDashboardSummary();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ height: 120, background: '#f1f5f9', borderRadius: 14, animation: 'pulse 1.5s infinite' }} />
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
      <MetricCard
        icon="💰"
        label="Total Outstanding"
        value={fmt(data.totalOutstanding)}
        valueColor="#111827"
        sub="Across all active customers"
      />
      <MetricCard
        icon="✅"
        label="Collected Today"
        value={fmt(data.todaysCollections)}
        valueColor="#059669"
        sub="Payments received today"
      />
      <MetricCard
        icon="🧾"
        label="Sales Today"
        value={fmt(data.todaysSales)}
        valueColor="#4f46e5"
        sub="Credit invoices raised today"
      />
      <MetricCard
        icon="⚠️"
        label="Overdue Customers"
        value={data.overdueCustomers ?? 0}
        valueColor={data.overdueCustomers > 0 ? '#dc2626' : '#111827'}
        sub="Past payment deadline"
        onClick={data.overdueCustomers > 0 ? () => navigate('/collections') : undefined}
      />
      <MetricCard
        icon="🔔"
        label="Due This Week"
        value={data.nearDueCustomers ?? 0}
        valueColor="#d97706"
        sub="Customers nearing due date"
        onClick={() => navigate('/collections')}
      />
      <MetricCard
        icon="📊"
        label="Buffer Usage"
        value={data.bufferUsageCount ?? 0}
        valueColor="#7c3aed"
        sub="Customers using buffer credit"
      />
      <MetricCard
        icon="👥"
        label="Active Customers"
        value={data.activeCustomers ?? 0}
        valueColor="#059669"
        sub="Currently active accounts"
      />
      <MetricCard
        icon="🚫"
        label="Blocked Customers"
        value={data.blockedCustomers ?? 0}
        valueColor={data.blockedCustomers > 0 ? '#dc2626' : '#6b7280'}
        sub="Accounts currently blocked"
      />
    </div>
  );
};

export default KPIGrid;
