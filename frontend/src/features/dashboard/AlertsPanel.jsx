import React from 'react';
import { useDashboardAlerts } from './services/useDashboard';

const ALERT_CONFIG = {
  CRITICAL: { bg: '#fee2e2', border: '#fca5a5', color: '#991b1b', icon: '🚨', dot: '#ef4444' },
  WARNING:  { bg: '#fef3c7', border: '#fcd34d', color: '#92400e', icon: '⚠️', dot: '#f59e0b' },
  INFO:     { bg: '#eff6ff', border: '#bfdbfe', color: '#1e3a5f', icon: 'ℹ️', dot: '#3b82f6' },
};

const AlertsPanel = () => {
  const { data, isLoading } = useDashboardAlerts();

  return (
    <div style={{
      background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden',
    }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>
            Alerts
            {data && data.length > 0 && (
              <span style={{
                marginLeft: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 20, height: 20, borderRadius: '50%', background: '#fee2e2', color: '#dc2626',
                fontSize: 11, fontWeight: 700,
              }}>
                {data.length}
              </span>
            )}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>Items needing your attention</p>
        </div>
      </div>

      <div style={{ padding: '10px 12px', maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {isLoading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Loading…</div>
        ) : !data || data.length === 0 ? (
          <div style={{ padding: '24px 8px', textAlign: 'center' }}>
            <p style={{ fontSize: 28, margin: '0 0 8px' }}>✅</p>
            <p style={{ fontSize: 13, color: '#059669', fontWeight: 600, margin: 0 }}>All good — no alerts!</p>
          </div>
        ) : data.map(alert => {
          const cfg = ALERT_CONFIG[alert.type] || ALERT_CONFIG.INFO;
          return (
            <div key={alert.id} style={{
              padding: '12px 14px', borderRadius: 10,
              background: cfg.bg, border: `1px solid ${cfg.border}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{cfg.icon}</span>
                <div>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: cfg.color }}>{alert.title}</p>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: cfg.color, opacity: 0.85 }}>{alert.message}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertsPanel;
