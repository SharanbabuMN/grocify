import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardTopDebtors } from './services/useDashboard';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const TopDebtors = () => {
  const { data, isLoading } = useDashboardTopDebtors();
  const navigate = useNavigate();

  return (
    <div style={{
      background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden',
    }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Top Debtors</p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>Customers with highest outstanding</p>
        </div>
        <button
          onClick={() => navigate('/customers')}
          style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          View all →
        </button>
      </div>

      {isLoading ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Loading…</div>
      ) : !data || data.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
          <p style={{ fontSize: 32, margin: '0 0 8px' }}>🎉</p>
          <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>No outstanding balances right now!</p>
        </div>
      ) : (
        <>
          {/* Header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px',
            padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
          }}>
            {['Customer', 'Trust Level', 'Balance', ''].map((h, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: i === 2 ? 'right' : 'left' }}>
                {h}
              </span>
            ))}
          </div>
          {data.map((account, idx) => {
            const name = account.customer?.name || 'Unknown';
            const ini = initials(name);
            return (
              <div
                key={account.id}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px',
                  padding: '13px 20px', alignItems: 'center',
                  borderBottom: idx < data.length - 1 ? '1px solid #f9fafb' : 'none',
                  cursor: 'pointer', transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                onClick={() => account.customer?.id && navigate(`/customers/${account.customer.id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: '#fff',
                  }}>{ini}</div>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#111827' }}>{name}</p>
                    <p style={{ margin: 0, fontSize: 12, color: '#9ca3af' }}>{account.customer?.phone}</p>
                  </div>
                </div>
                <span style={{
                  display: 'inline-flex', alignItems: 'center',
                  padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: '#eef2ff', color: '#4f46e5',
                }}>
                  {account.customer?.trustLevel?.name || '—'}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#dc2626', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  {fmt(account.balance)}
                </span>
                <span style={{ fontSize: 12, color: '#4f46e5', textAlign: 'right', fontWeight: 600 }}>View →</span>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default TopDebtors;
