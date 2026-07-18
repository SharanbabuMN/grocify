import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useWorkspace } from './services/useWorkspace';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../utils/axios';
import OverviewTab from './OverviewTab';
import LedgerTab from './LedgerTab';
import InvoicesTab from './InvoicesTab';
import PaymentsTab from './PaymentsTab';
import ReminderTab from './ReminderTab';
import AnalyticsTab from './AnalyticsTab';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TABS = [
  { id: 'overview',  label: 'Overview',  icon: '◈' },
  { id: 'ledger',    label: 'Ledger',    icon: '📒' },
  { id: 'invoices',  label: 'Invoices',  icon: '🧾' },
  { id: 'payments',  label: 'Payments',  icon: '💳' },
  { id: 'reminders', label: 'Reminders', icon: '🔔' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
];

const STATUS_CONFIG = {
  ACTIVE:   { label: 'Active',   bg: '#d1fae5', color: '#065f46', dot: '#10b981' },
  BLOCKED:  { label: 'Blocked',  bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  INACTIVE: { label: 'Inactive', bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
};

const SideStatRow = ({ label, value, valueColor = '#111827' }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
    <span style={{ fontSize: 12, color: '#6b7280' }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 700, color: valueColor, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
  </div>
);

const CustomerWorkspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { data, isLoading, error, refetch } = useWorkspace(id);
  const [activeTab, setActiveTab] = useState('overview');
  const [statusLoading, setStatusLoading] = useState(false);

  const handleStatusToggle = async () => {
    if (!data?.customer) return;
    const newStatus = data.customer.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    if (!confirm(`Change customer status to ${newStatus}?`)) return;
    setStatusLoading(true);
    try {
      await api.patch(`/customers/${id}/status`, { status: newStatus });
      await refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setStatusLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '32px 28px', maxWidth: 1300, margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ width: 240, height: 420, background: '#f1f5f9', borderRadius: 14 }} />
          <div style={{ flex: 1, height: 420, background: '#f1f5f9', borderRadius: 14 }} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ padding: '80px 28px', textAlign: 'center' }}>
        <p style={{ fontSize: 40, margin: '0 0 12px' }}>❌</p>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#dc2626' }}>Error loading customer workspace</p>
        <p style={{ fontSize: 13, color: '#9ca3af', margin: '6px 0 20px' }}>
          {error?.response?.data?.message || 'Failed to fetch customer profile.'}
        </p>
        <button onClick={refetch} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
          Retry
        </button>
      </div>
    );
  }

  const { customer, summary } = data;
  const initials = customer.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const statusCfg = STATUS_CONFIG[customer.status] || STATUS_CONFIG.INACTIVE;
  const creditLimit = summary?.creditLimit || 0;
  const outstanding = summary?.outstandingBalance || 0;
  const utilization = creditLimit > 0 ? Math.min((outstanding / creditLimit) * 100, 100) : 0;
  const utilizationColor = utilization > 90 ? '#dc2626' : utilization > 70 ? '#d97706' : '#10b981';

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* Breadcrumb */}
      <nav style={{ marginBottom: 20, fontSize: 13, color: '#6b7280' }}>
        <Link to="/customers" style={{ color: '#6b7280', textDecoration: 'none' }}>Customers</Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#111827', fontWeight: 600 }}>{customer.name}</span>
      </nav>

      {/* Two-column workspace */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

        {/* ─── Customer Sidebar ─────────────────────────────────── */}
        <div style={{ width: 248, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Identity Card */}
          <div style={{
            background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden',
          }}>
            {/* Avatar banner */}
            <div style={{
              padding: '24px 20px 16px',
              background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
              textAlign: 'center',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', margin: '0 auto 12px',
                background: 'rgba(255,255,255,0.2)',
                border: '3px solid rgba(255,255,255,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, fontWeight: 800, color: '#fff',
              }}>
                {initials}
              </div>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#fff' }}>{customer.name}</p>
              <p style={{ margin: '4px 0 10px', fontSize: 11, color: '#a5b4fc', fontFamily: 'monospace' }}>
                {customer.customerCode}
              </p>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                background: statusCfg.bg, color: statusCfg.color,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusCfg.dot, flexShrink: 0 }} />
                {statusCfg.label}
              </span>
            </div>

            {/* Stats */}
            <div style={{ padding: '14px 16px' }}>
              <SideStatRow label="Outstanding" value={fmt(outstanding)} valueColor={outstanding > 0 ? '#dc2626' : '#059669'} />
              <SideStatRow label="Available" value={fmt(summary?.availableCredit || 0)} valueColor="#4f46e5" />
              <SideStatRow label="Credit Limit" value={fmt(creditLimit)} />
              <SideStatRow label="Trust Level" value={customer.trustLevelName || '—'} />
              <SideStatRow label="Overdue Days" value={`${summary?.overdueDays || 0}d`} valueColor={summary?.overdueDays > 0 ? '#d97706' : '#6b7280'} />

              {/* Credit utilization bar */}
              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>Credit Usage</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: utilizationColor }}>{utilization.toFixed(0)}%</span>
                </div>
                <div style={{ height: 6, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 3,
                    width: `${utilization}%`,
                    background: `linear-gradient(90deg, ${utilizationColor}, ${utilizationColor}cc)`,
                    transition: 'width 0.3s ease',
                  }} />
                </div>
              </div>

              {/* Contact */}
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
                <p style={{ margin: 0, fontSize: 13, color: '#374151' }}>📱 {customer.phone}</p>
                {customer.email && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9ca3af' }}>✉️ {customer.email}</p>}
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div style={{
            background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)', padding: '14px 14px',
          }}>
            <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick Actions
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {hasPermission('CREDIT_SALE_CREATE') && (
                <button
                  onClick={() => navigate(`/credit-sales/new?customerId=${customer.id}`)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #c7d2fe', background: '#eef2ff', color: '#4f46e5', fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}
                >
                  🧾 New Credit Sale
                </button>
              )}
              {hasPermission('PAYMENT_CREATE') && (
                <button
                  onClick={() => navigate(`/payments/new?customerId=${customer.id}`)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #a7f3d0', background: '#d1fae5', color: '#065f46', fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}
                >
                  💳 Record Payment
                </button>
              )}
              {hasPermission('CUSTOMER_UPDATE') && (
                <button
                  onClick={() => navigate(`/customers/${customer.id}/edit`)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#f9fafb', color: '#374151', fontSize: 12, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
                >
                  ✏️ Edit Details
                </button>
              )}
              {hasPermission('CUSTOMER_DELETE') && (
                <button
                  onClick={handleStatusToggle}
                  disabled={statusLoading}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                    border: customer.status === 'ACTIVE' ? '1px solid #fca5a5' : '1px solid #a7f3d0',
                    background: customer.status === 'ACTIVE' ? '#fff5f5' : '#d1fae5',
                    color: customer.status === 'ACTIVE' ? '#dc2626' : '#065f46',
                  }}
                >
                  {statusLoading ? '⏳ Updating…' : customer.status === 'ACTIVE' ? '🚫 Block Customer' : '✅ Activate Customer'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ─── Main Tab Content ─────────────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Tab bar */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            display: 'flex', padding: '6px 8px', gap: 2,
          }}>
            {TABS.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '7px 14px', borderRadius: 8, border: 'none',
                    background: isActive ? '#4f46e5' : 'transparent',
                    color: isActive ? '#fff' : '#6b7280',
                    fontSize: 12, fontWeight: isActive ? 700 : 500,
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: 14 }}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div>
            {activeTab === 'overview'  && <OverviewTab data={data} />}
            {activeTab === 'ledger'    && <LedgerTab customerId={id} customer={customer} summary={summary} active={activeTab === 'ledger'} />}
            {activeTab === 'invoices'  && <InvoicesTab customerId={id} active={activeTab === 'invoices'} />}
            {activeTab === 'payments'  && <PaymentsTab customerId={id} active={activeTab === 'payments'} />}
            {activeTab === 'reminders' && <ReminderTab data={data} />}
            {activeTab === 'analytics' && <AnalyticsTab data={data} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerWorkspace;
