import React from 'react';
import { useDashboardActivities } from './services/useDashboard';

const ACTION_ICONS = {
  CREDIT_SALE_CREATED: { icon: '🧾', color: '#6366f1', bg: '#eef2ff' },
  PAYMENT_CREATED: { icon: '💳', color: '#059669', bg: '#d1fae5' },
  CUSTOMER_CREATED: { icon: '👤', color: '#0284c7', bg: '#e0f2fe' },
  CUSTOMER_UPDATED: { icon: '✏️', color: '#d97706', bg: '#fef3c7' },
  CREDIT_SALE_REVERSED: { icon: '↩️', color: '#9d174d', bg: '#fce7f3' },
  DEFAULT: { icon: '•', color: '#6b7280', bg: '#f3f4f6' },
};

const formatTimeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const ActivityFeed = () => {
  const { data, isLoading } = useDashboardActivities();

  return (
    <div style={{
      background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden',
    }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>Recent Activity</p>
        <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>Latest events across your store</p>
      </div>

      <div style={{ padding: '8px 0', maxHeight: 340, overflowY: 'auto' }}>
        {isLoading ? (
          <div style={{ padding: '24px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Loading…</div>
        ) : !data || data.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: 28, margin: '0 0 8px' }}>📭</p>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>No recent activity</p>
          </div>
        ) : data.map((activity) => {
          const cfg = ACTION_ICONS[activity.action] || ACTION_ICONS.DEFAULT;
          return (
            <div key={activity.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              padding: '10px 20px',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 15,
              }}>
                {cfg.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, color: '#374151', lineHeight: 1.4 }}>
                  <span style={{ fontWeight: 600 }}>{activity.user?.name || 'System'}</span>{' '}
                  <span style={{ color: '#6b7280' }}>{activity.action.replace(/_/g, ' ').toLowerCase()}</span>
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>
                  {formatTimeAgo(activity.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeed;
