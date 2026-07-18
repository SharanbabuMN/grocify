import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import KPIGrid from './KPIGrid';
import ChartsSection from './ChartsSection';
import TopDebtors from './TopDebtors';
import ActivityFeed from './ActivityFeed';
import AlertsPanel from './AlertsPanel';

const QuickAction = ({ icon, label, desc, color, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 16px', borderRadius: 12, border: `1.5px solid ${color}30`,
      background: `${color}08`, cursor: 'pointer', textAlign: 'left', width: '100%',
      transition: 'all 0.15s',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = `${color}14`; e.currentTarget.style.borderColor = `${color}60`; }}
    onMouseLeave={e => { e.currentTarget.style.background = `${color}08`; e.currentTarget.style.borderColor = `${color}30`; }}
  >
    <span style={{
      width: 40, height: 40, borderRadius: 10, flexShrink: 0,
      background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
    }}>{icon}</span>
    <div>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>{label}</p>
      <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>{desc}</p>
    </div>
  </button>
);

const DashboardPage = () => {
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dayLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ padding: '28px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* ─── Page Header ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#111827' }}>
            {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>{dayLabel}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {hasPermission('CREDIT_SALE_CREATE') && (
            <button
              onClick={() => navigate('/credit-sales/new')}
              style={{
                padding: '9px 18px', borderRadius: 9, border: 'none',
                background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700,
                cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.3)',
              }}
            >
              + New Sale
            </button>
          )}
          {hasPermission('PAYMENT_CREATE') && (
            <button
              onClick={() => navigate('/payments/new')}
              style={{
                padding: '9px 18px', borderRadius: 9,
                border: '1.5px solid #e5e7eb', background: '#fff',
                color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >
              + Payment
            </button>
          )}
        </div>
      </div>

      {/* ─── Main 3-column grid ──────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: 'auto', gap: 20 }}>

        {/* KPI Grid — spans 2 cols */}
        <div style={{ gridColumn: '1 / 3' }}>
          <KPIGrid />
        </div>

        {/* Quick Actions — col 3 */}
        <div style={{ gridColumn: '3 / 4', display: 'flex', flexDirection: 'column', gap: 0 }}>
          <div style={{
            background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Quick Actions</p>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>Common daily tasks</p>
            </div>
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {hasPermission('CREDIT_SALE_CREATE') && (
                <QuickAction icon="🧾" label="New Credit Sale" desc="Create invoice for a customer" color="#6366f1" onClick={() => navigate('/credit-sales/new')} />
              )}
              {hasPermission('PAYMENT_CREATE') && (
                <QuickAction icon="💳" label="Record Payment" desc="Log a customer payment" color="#059669" onClick={() => navigate('/payments/new')} />
              )}
              {hasPermission('CUSTOMER_CREATE') && (
                <QuickAction icon="👤" label="Add Customer" desc="Register a new customer" color="#0284c7" onClick={() => navigate('/customers/new')} />
              )}
              {hasPermission('SEND_REMINDER') && (
                <QuickAction icon="🔔" label="View Collections" desc="Check due & overdue" color="#d97706" onClick={() => navigate('/collections')} />
              )}
            </div>
          </div>
        </div>

        {/* Charts — spans 2 cols */}
        <div style={{ gridColumn: '1 / 3' }}>
          <ChartsSection />
        </div>

        {/* Alerts — col 3 */}
        <div style={{ gridColumn: '3 / 4' }}>
          <AlertsPanel />
        </div>

        {/* Top Debtors — spans 2 cols */}
        <div style={{ gridColumn: '1 / 3' }}>
          <TopDebtors />
        </div>

        {/* Activity — col 3 */}
        <div style={{ gridColumn: '3 / 4' }}>
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
