import React from 'react';
import { Link } from 'react-router-dom';

const REPORTS = [
  {
    id: 'outstanding',
    name: 'Outstanding Customers',
    desc: 'Customers with active credit balances and overdue amounts.',
    icon: '⚠️',
    accent: '#dc2626',
    bg: '#fff5f5',
    border: '#fca5a5',
  },
  {
    id: 'credit-sales',
    name: 'Credit Sales',
    desc: 'All credit sales issued, with status and amounts.',
    icon: '🧾',
    accent: '#4f46e5',
    bg: '#eef2ff',
    border: '#c7d2fe',
  },
  {
    id: 'payments',
    name: 'Payment History',
    desc: 'Complete log of all payments received by method.',
    icon: '💳',
    accent: '#059669',
    bg: '#d1fae5',
    border: '#a7f3d0',
  },
  {
    id: 'collections',
    name: 'Collections & Overdue',
    desc: 'Overdue accounts and reminder dispatch histories.',
    icon: '🔔',
    accent: '#d97706',
    bg: '#fef3c7',
    border: '#fde68a',
  },
  {
    id: 'customer-ledger',
    name: 'Customer Ledger',
    desc: 'Full transaction history for any individual customer.',
    icon: '📒',
    accent: '#7c3aed',
    bg: '#f5f3ff',
    border: '#ddd6fe',
  },
  {
    id: 'trust-levels',
    name: 'Trust Level Summary',
    desc: 'Credit limit utilization and buffer usage by tier.',
    icon: '🏅',
    accent: '#0284c7',
    bg: '#e0f2fe',
    border: '#7dd3fc',
  },
  {
    id: 'audit',
    name: 'Audit Logs',
    desc: 'System activity, user actions, and login history.',
    icon: '🔍',
    accent: '#374151',
    bg: '#f9fafb',
    border: '#e5e7eb',
  },
];

const ReportsDashboard = () => {
  return (
    <div style={{ padding: '24px 28px', maxWidth: 1100, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Reports & Analytics</h1>
        <p style={{ margin: '5px 0 0', fontSize: 13, color: '#9ca3af' }}>
          Generate, filter, export, and print financial reports for your store.
        </p>
      </div>

      {/* Report cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {REPORTS.map(r => (
          <Link
            key={r.id}
            to={`/reports/${r.id}`}
            style={{ textDecoration: 'none' }}
          >
            <div
              style={{
                background: '#fff', borderRadius: 14,
                border: `1px solid #e5e7eb`,
                padding: '20px 22px',
                height: '100%', boxSizing: 'border-box',
                transition: 'all 0.15s',
                cursor: 'pointer',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = r.border;
                e.currentTarget.style.background = r.bg;
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 6px 20px rgba(0,0,0,0.08)`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.background = '#fff';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                  background: r.bg, border: `1.5px solid ${r.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22,
                }}>
                  {r.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: '#111827' }}>{r.name}</p>
                  <p style={{ margin: '5px 0 0', fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>{r.desc}</p>
                </div>
              </div>
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: r.accent }}>Open Report →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ReportsDashboard;
