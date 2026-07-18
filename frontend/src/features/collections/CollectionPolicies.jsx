import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCollectionPolicies, useCreatePolicy, useUpdatePolicy } from './services/useCollections';

const CHANNEL_CONFIG = {
  WHATSAPP: { bg: '#d1fae5', color: '#065f46', icon: '💬', label: 'WhatsApp' },
  SMS:      { bg: '#eef2ff', color: '#4f46e5', icon: '📱', label: 'SMS' },
  EMAIL:    { bg: '#fef3c7', color: '#92400e', icon: '📧', label: 'Email' },
};

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8,
  border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
  outline: 'none', boxSizing: 'border-box', background: '#fff',
};

const FieldLabel = ({ children }) => (
  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
    {children}
  </label>
);

const CollectionPolicies = () => {
  const { data: policiesData, isLoading } = useCollectionPolicies();
  const createPolicy = useCreatePolicy();
  const updatePolicy = useUpdatePolicy();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '', daysBeforeDue: 3, daysAfterDue: 0, maximumRetries: 3, channel: 'WHATSAPP',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createPolicy.mutate(formData, {
      onSuccess: () => {
        setShowForm(false);
        setFormData({ name: '', daysBeforeDue: 3, daysAfterDue: 0, maximumRetries: 3, channel: 'WHATSAPP' });
      },
      onError: (err) => alert(err.response?.data?.message || 'Failed to create policy'),
    });
  };

  const toggleActive = (policy) => {
    updatePolicy.mutate({ id: policy.id, data: { isActive: !policy.isActive } });
  };

  const policies = policiesData?.data || [];

  return (
    <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 8 }}>
            <Link to="/collections" style={{ color: '#9ca3af', textDecoration: 'none' }}>Collections</Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <span style={{ color: '#111827', fontWeight: 600 }}>Reminder Policies</span>
          </nav>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Reminder Policies</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            Configure automated collection rules for different payment scenarios
          </p>
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          style={{
            padding: '9px 18px', borderRadius: 9, border: 'none',
            background: showForm ? '#f3f4f6' : '#4f46e5',
            color: showForm ? '#374151' : '#fff',
            fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}
        >
          {showForm ? '✕ Cancel' : '+ New Policy'}
        </button>
      </div>

      {/* New Policy Form */}
      {showForm && (
        <div style={{
          background: '#fff', borderRadius: 14, border: '1.5px solid #c7d2fe',
          padding: '20px 22px', marginBottom: 20,
          boxShadow: '0 4px 16px rgba(79,70,229,0.08)',
        }}>
          <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 800, color: '#4f46e5' }}>New Reminder Policy</p>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div style={{ gridColumn: '1 / 3' }}>
                <FieldLabel>Policy Name *</FieldLabel>
                <input
                  type="text" required value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. 3 Days Before Due Reminder"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              <div>
                <FieldLabel>Channel</FieldLabel>
                <select
                  value={formData.channel}
                  onChange={e => setFormData({ ...formData, channel: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  <option value="WHATSAPP">💬 WhatsApp</option>
                  <option value="SMS">📱 SMS</option>
                  <option value="EMAIL">📧 Email</option>
                </select>
              </div>
              <div>
                <FieldLabel>Days Before Due</FieldLabel>
                <input
                  type="number" min="0" value={formData.daysBeforeDue}
                  onChange={e => setFormData({ ...formData, daysBeforeDue: Number(e.target.value) })}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              <div>
                <FieldLabel>Days After Due (Overdue)</FieldLabel>
                <input
                  type="number" min="0" value={formData.daysAfterDue}
                  onChange={e => setFormData({ ...formData, daysAfterDue: Number(e.target.value) })}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              <div>
                <FieldLabel>Maximum Retries</FieldLabel>
                <input
                  type="number" min="1" max="10" value={formData.maximumRetries}
                  onChange={e => setFormData({ ...formData, maximumRetries: Number(e.target.value) })}
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit" disabled={createPolicy.isPending}
                style={{
                  padding: '9px 20px', borderRadius: 8, border: 'none',
                  background: createPolicy.isPending ? '#a5b4fc' : '#4f46e5',
                  color: '#fff', fontSize: 13, fontWeight: 700,
                  cursor: createPolicy.isPending ? 'not-allowed' : 'pointer',
                }}
              >
                {createPolicy.isPending ? '⏳ Saving…' : '✓ Save Policy'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Policy Cards */}
      {isLoading ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>⏳ Loading policies…</div>
      ) : policies.length === 0 && !showForm ? (
        <div style={{
          padding: '64px 24px', textAlign: 'center',
          background: '#fff', borderRadius: 14, border: '1px dashed #e5e7eb',
        }}>
          <p style={{ fontSize: 36, margin: '0 0 12px' }}>⚙️</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No policies configured</p>
          <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 20px' }}>
            Create your first reminder policy to automate customer follow-ups.
          </p>
          <button
            onClick={() => setShowForm(true)}
            style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
          >
            + New Policy
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {policies.map(policy => {
            const channelCfg = CHANNEL_CONFIG[policy.channel] || CHANNEL_CONFIG.SMS;
            return (
              <div
                key={policy.id}
                style={{
                  background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
                  padding: '16px 20px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  transition: 'border-color 0.15s',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#c7d2fe'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Channel badge */}
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                    background: channelCfg.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20,
                  }}>
                    {channelCfg.icon}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>{policy.name}</p>
                    <div style={{ display: 'flex', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>
                        Channel: <strong style={{ color: channelCfg.color }}>{channelCfg.label}</strong>
                      </span>
                      {policy.daysBeforeDue != null && (
                        <span style={{ fontSize: 11, color: '#6b7280' }}>
                          Before: <strong style={{ color: '#111827' }}>{policy.daysBeforeDue}d</strong>
                        </span>
                      )}
                      {policy.daysAfterDue != null && policy.daysAfterDue > 0 && (
                        <span style={{ fontSize: 11, color: '#6b7280' }}>
                          After: <strong style={{ color: '#dc2626' }}>{policy.daysAfterDue}d</strong>
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: '#6b7280' }}>
                        Retries: <strong style={{ color: '#111827' }}>{policy.maximumRetries}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleActive(policy)}
                  style={{
                    padding: '6px 14px', borderRadius: 20, border: 'none',
                    background: policy.isActive ? '#d1fae5' : '#f3f4f6',
                    color: policy.isActive ? '#065f46' : '#9ca3af',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 6,
                    flexShrink: 0,
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: policy.isActive ? '#10b981' : '#d1d5db', flexShrink: 0 }} />
                  {policy.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CollectionPolicies;
