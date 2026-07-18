import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollectionSchedules, useSendManualReminder } from './services/useCollections';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const STATUS_CONFIG = {
  ACTIVE:   { bg: '#eef2ff', color: '#4f46e5', dot: '#6366f1', label: 'Active' },
  OVERDUE:  { bg: '#fee2e2', color: '#991b1b', dot: '#ef4444', label: 'Overdue' },
  PAID:     { bg: '#d1fae5', color: '#065f46', dot: '#10b981', label: 'Paid' },
};

const TABS = [
  { id: 'ACTIVE',  label: 'Active',  icon: '📋', color: '#4f46e5' },
  { id: 'OVERDUE', label: 'Overdue', icon: '🚨', color: '#dc2626' },
  { id: 'PAID',    label: 'Paid',    icon: '✅', color: '#059669' },
];

const CollectionDashboard = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('ACTIVE');
  const [sendingId, setSendingId] = useState(null);

  const { data, isLoading } = useCollectionSchedules({ status: activeFilter });
  const sendReminder = useSendManualReminder();

  const schedules = data?.data || [];

  const handleSendReminder = async (scheduleId) => {
    setSendingId(scheduleId);
    try {
      await sendReminder.mutateAsync(scheduleId);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* ─── Header ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Collections</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            Track and manage customer payment schedules
          </p>
        </div>
        <button
          onClick={() => navigate('/collections/policies')}
          style={{
            padding: '9px 16px', borderRadius: 9, border: '1.5px solid #e5e7eb',
            background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          ⚙️ Policies
        </button>
      </div>

      {/* ─── Filter Tabs ───────────────────────────────────────── */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
        padding: '6px 8px', marginBottom: 20,
        display: 'flex', gap: 4,
      }}>
        {TABS.map(tab => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px',
                borderRadius: 8, border: 'none', cursor: 'pointer',
                background: isActive ? tab.color : 'transparent',
                color: isActive ? '#fff' : '#6b7280',
                fontSize: 13, fontWeight: isActive ? 700 : 500,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 15 }}>{tab.icon}</span>
              <span>{tab.label}</span>
              {isActive && !isLoading && (
                <span style={{
                  background: 'rgba(255,255,255,0.25)', borderRadius: 10,
                  padding: '1px 7px', fontSize: 11, fontWeight: 800,
                }}>
                  {schedules.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ─── Content ───────────────────────────────────────────── */}
      {isLoading ? (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '64px 24px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
          ⏳ Loading schedules…
        </div>
      ) : schedules.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '64px 24px', textAlign: 'center' }}>
          <p style={{ fontSize: 40, margin: '0 0 12px' }}>
            {activeFilter === 'PAID' ? '✅' : activeFilter === 'OVERDUE' ? '🎉' : '📋'}
          </p>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>
            {activeFilter === 'OVERDUE' ? 'No overdue accounts!' : `No ${activeFilter.toLowerCase()} schedules`}
          </p>
          <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>
            {activeFilter === 'OVERDUE' ? 'All customers are up to date with their payments.' : `Switch to another tab to view other schedules.`}
          </p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          {/* Column headers */}
          <div style={{
            display: 'grid', gridTemplateColumns: '2fr 140px 140px 140px 100px 120px',
            padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
          }}>
            {['Customer', 'Invoice', 'Due Date', 'Next Reminder', 'Status', 'Action'].map((h, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 700, color: '#9ca3af',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                textAlign: i === 5 ? 'right' : 'left',
              }}>
                {h}
              </span>
            ))}
          </div>

          {/* Schedule rows */}
          {schedules.map((schedule, idx) => {
            const statusCfg = STATUS_CONFIG[schedule.status] || STATUS_CONFIG.ACTIVE;
            const days = daysUntil(schedule.dueDate);
            const isOverdue = schedule.status === 'OVERDUE';
            const isSending = sendingId === schedule.id;
            const initials = (schedule.customer?.name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

            return (
              <div
                key={schedule.id}
                style={{
                  display: 'grid', gridTemplateColumns: '2fr 140px 140px 140px 100px 120px',
                  padding: '14px 20px', alignItems: 'center',
                  borderBottom: idx < schedules.length - 1 ? '1px solid #f9fafb' : 'none',
                  background: isOverdue ? '#fffbfb' : 'transparent',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = isOverdue ? '#fff5f5' : '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = isOverdue ? '#fffbfb' : 'transparent'}
              >
                {/* Customer */}
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                  onClick={() => schedule.customer?.id && navigate(`/customers/${schedule.customer.id}`)}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    background: isOverdue ? 'linear-gradient(135deg, #dc2626, #ef4444)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, color: '#fff',
                  }}>
                    {initials}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>
                      {schedule.customer?.name}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>
                      {schedule.customer?.phone}
                    </p>
                  </div>
                </div>

                {/* Invoice # */}
                <span
                  style={{ fontSize: 12, fontWeight: 700, color: '#4f46e5', fontFamily: 'monospace', cursor: 'pointer' }}
                  onClick={() => schedule.creditSaleId && navigate(`/credit-sales/${schedule.creditSaleId}`)}
                >
                  {schedule.sale?.invoiceNumber || '—'}
                </span>

                {/* Due date */}
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: isOverdue ? '#dc2626' : '#374151', fontWeight: isOverdue ? 700 : 500 }}>
                    {formatDate(schedule.dueDate)}
                  </p>
                  {days !== null && (
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: isOverdue ? '#dc2626' : days <= 3 ? '#d97706' : '#9ca3af', fontWeight: 600 }}>
                      {isOverdue
                        ? `${Math.abs(days)}d overdue`
                        : days === 0 ? 'Due today'
                        : `${days}d left`}
                    </p>
                  )}
                </div>

                {/* Next reminder */}
                <span style={{ fontSize: 12, color: '#6b7280' }}>
                  {schedule.nextReminderAt ? formatDate(schedule.nextReminderAt) : '—'}
                </span>

                {/* Status badge */}
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: statusCfg.bg, color: statusCfg.color,
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusCfg.dot, flexShrink: 0 }} />
                  {statusCfg.label}
                </span>

                {/* Action button */}
                <div style={{ textAlign: 'right' }}>
                  {schedule.status !== 'PAID' && (
                    <button
                      onClick={() => handleSendReminder(schedule.id)}
                      disabled={isSending}
                      style={{
                        padding: '6px 14px', borderRadius: 7, border: 'none',
                        background: isSending ? '#e5e7eb' : isOverdue ? '#fee2e2' : '#eef2ff',
                        color: isSending ? '#9ca3af' : isOverdue ? '#dc2626' : '#4f46e5',
                        fontSize: 12, fontWeight: 700, cursor: isSending ? 'not-allowed' : 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      {isSending ? '⏳' : isOverdue ? '🔔 Remind' : '🔔 Remind'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CollectionDashboard;
