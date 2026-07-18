import React, { useState } from 'react';
import api from '../../../utils/axios';

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const TYPE_CONFIG = {
  AUTO:   { bg: '#eef2ff', color: '#4f46e5', icon: '🤖', label: 'Auto' },
  MANUAL: { bg: '#fef3c7', color: '#92400e', icon: '✋', label: 'Manual' },
  SYSTEM: { bg: '#f3f4f6', color: '#374151', icon: '⚙️', label: 'System' },
};

const STATUS_CONFIG = {
  SENT:      { bg: '#d1fae5', color: '#065f46', icon: '✓' },
  COMPLETED: { bg: '#d1fae5', color: '#065f46', icon: '✓' },
  FAILED:    { bg: '#fee2e2', color: '#991b1b', icon: '✗' },
  PENDING:   { bg: '#fef3c7', color: '#92400e', icon: '◷' },
};

const ReminderTab = ({ data }) => {
  const { reminders } = data;
  const [retryingId, setRetryingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleRetry = async (reminder) => {
    if (!reminder.scheduleId) {
      showToast('No active collection schedule linked to this reminder.');
      return;
    }
    setRetryingId(reminder.id);
    try {
      await api.post(`/collections/${reminder.scheduleId}/send`);
      showToast('Reminder sent successfully.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send reminder.');
    } finally {
      setRetryingId(null);
    }
  };

  if (!reminders || reminders.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '64px 24px',
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
      }}>
        <p style={{ fontSize: 36, margin: '0 0 12px' }}>🔔</p>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No reminders sent yet</p>
        <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>
          Reminders are sent automatically or manually from the Collections module.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Toast */}
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, right: 24, zIndex: 999,
          background: '#111827', color: '#fff', padding: '10px 18px',
          borderRadius: 10, fontSize: 13, fontWeight: 600,
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          animation: 'fadeIn 0.2s ease',
        }}>
          {toastMsg}
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '150px 80px 90px 1fr 110px 90px',
          padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['Date', 'Type', 'Status', 'Message Preview', 'Sent By', ''].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: i === 5 ? 'right' : 'left',
            }}>
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        {reminders.map((rem, idx) => {
          const typeCfg = TYPE_CONFIG[rem.type] || TYPE_CONFIG.SYSTEM;
          const statusCfg = STATUS_CONFIG[rem.status] || STATUS_CONFIG.PENDING;
          const isRetrying = retryingId === rem.id;

          return (
            <div
              key={rem.id}
              style={{
                display: 'grid', gridTemplateColumns: '150px 80px 90px 1fr 110px 90px',
                padding: '12px 20px', alignItems: 'center',
                borderBottom: idx < reminders.length - 1 ? '1px solid #f9fafb' : 'none',
              }}
            >
              <span style={{ fontSize: 12, color: '#6b7280' }}>{formatDateTime(rem.date)}</span>

              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                background: typeCfg.bg, color: typeCfg.color,
              }}>
                {typeCfg.icon} {typeCfg.label}
              </span>

              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                background: statusCfg.bg, color: statusCfg.color,
              }}>
                {statusCfg.icon} {rem.status}
              </span>

              <span
                style={{
                  fontSize: 12, color: '#374151', overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 12,
                }}
                title={rem.messagePreview}
              >
                {rem.messagePreview || '—'}
              </span>

              <span style={{ fontSize: 12, color: '#6b7280' }}>{rem.sentBy || '—'}</span>

              <div style={{ textAlign: 'right' }}>
                <button
                  onClick={() => handleRetry(rem)}
                  disabled={isRetrying}
                  style={{
                    padding: '5px 12px', borderRadius: 7, border: 'none',
                    background: isRetrying ? '#f3f4f6' : '#eef2ff',
                    color: isRetrying ? '#9ca3af' : '#4f46e5',
                    fontSize: 11, fontWeight: 700, cursor: isRetrying ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isRetrying ? '⏳' : '🔄 Retry'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReminderTab;
