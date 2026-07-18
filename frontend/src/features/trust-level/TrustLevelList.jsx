import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetTrustLevels, useUpdateTrustLevelStatus, useDeleteTrustLevel } from './services/useTrustLevels';
import { useAuth } from '../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

// Color themes per tier order (index)
const TIER_THEMES = [
  { accent: '#10b981', bg: 'linear-gradient(135deg, #065f46 0%, #047857 100%)', badge: '#d1fae5', badgeText: '#065f46', emoji: '🥇' },
  { accent: '#6366f1', bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', badge: '#eef2ff', badgeText: '#4f46e5', emoji: '🥈' },
  { accent: '#f59e0b', bg: 'linear-gradient(135deg, #78350f 0%, #92400e 100%)', badge: '#fef3c7', badgeText: '#92400e', emoji: '🥉' },
  { accent: '#0284c7', bg: 'linear-gradient(135deg, #0c4a6e 0%, #075985 100%)', badge: '#e0f2fe', badgeText: '#075985', emoji: '⭐' },
];

const TrustLevelCard = ({ level, idx, onEdit, onView, onToggle, onDelete, canManage }) => {
  const theme = TIER_THEMES[idx % TIER_THEMES.length];
  const maxAllowed = Number(level.creditLimit) + Number(level.bufferAmount);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{
      background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb',
      boxShadow: '0 1px 6px rgba(0,0,0,0.07)', overflow: 'hidden',
    }}>
      {/* Card header */}
      <div style={{ background: theme.bg, padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ fontSize: 28 }}>{theme.emoji}</span>
            <p style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 800, color: '#fff' }}>{level.name}</p>
          </div>
          <span style={{
            padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: level.isActive ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.3)',
            color: '#fff',
          }}>
            {level.isActive ? '● Active' : '○ Inactive'}
          </span>
        </div>
        <p style={{ margin: '8px 0 0', fontSize: 28, fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>
          {fmt(level.creditLimit)}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>Credit Limit</p>
      </div>

      {/* Card body */}
      <div style={{ padding: '16px 20px' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Buffer</p>
            <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 700, color: '#111827', fontVariantNumeric: 'tabular-nums' }}>{fmt(level.bufferAmount)}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Max</p>
            <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 700, color: theme.accent, fontVariantNumeric: 'tabular-nums' }}>{fmt(maxAllowed)}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Terms</p>
            <p style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 700, color: '#111827' }}>{level.paymentDeadlineDays}d</p>
          </div>
        </div>

        {level.description && (
          <p style={{ margin: '0 0 14px', fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>{level.description}</p>
        )}

        {/* Actions */}
        {canManage && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => onView(level.id)}
              style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              View
            </button>
            <button
              onClick={() => onEdit(level.id)}
              style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', background: theme.badge, color: theme.badgeText, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Edit
            </button>
            <button
              onClick={() => onToggle(level.id, level.isActive)}
              style={{
                flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                background: level.isActive ? '#fff5f5' : '#d1fae5',
                color: level.isActive ? '#dc2626' : '#065f46',
              }}
            >
              {level.isActive ? 'Disable' : 'Enable'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const TrustLevelList = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading, isError, error } = useGetTrustLevels({ page: 1, limit: 20, search, status });
  const updateStatusMutation = useUpdateTrustLevelStatus();
  const deleteMutation = useDeleteTrustLevel();

  const handleToggle = (id, currentStatus) => {
    if (!confirm(`${currentStatus ? 'Deactivate' : 'Activate'} this trust level?`)) return;
    updateStatusMutation.mutate({ id, isActive: !currentStatus });
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this trust level? This cannot be undone.')) return;
    deleteMutation.mutate(id, {
      onError: (err) => alert(err.response?.data?.message || 'Failed to delete trust level'),
    });
  };

  const canManage = hasPermission('TRUSTLEVEL_CREATE') || hasPermission('TRUSTLEVEL_UPDATE');
  const levels = data?.data || [];

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Trust Levels</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            Credit tier configuration for your customers
          </p>
        </div>
        {hasPermission('TRUSTLEVEL_CREATE') && (
          <button
            onClick={() => navigate('/trust-levels/new')}
            style={{
              padding: '9px 18px', borderRadius: 9, border: 'none',
              background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.25)',
            }}
          >
            + Add Trust Level
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
        padding: '14px 16px', marginBottom: 20,
        display: 'flex', gap: 10, alignItems: 'center',
      }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: '#9ca3af' }}>🔍</span>
          <input
            type="text"
            placeholder="Search by name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '8px 12px 8px 34px', borderRadius: 8,
              border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13, outline: 'none', background: '#fff' }}
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Comparison table */}
      {levels.length > 1 && (
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '12px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Comparison</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f9fafb' }}>
                  <th style={{ padding: '10px 20px', textAlign: 'left', fontWeight: 700, color: '#6b7280', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tier</th>
                  {levels.map(l => (
                    <th key={l.id} style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#111827', fontSize: 13 }}>{l.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Credit Limit', key: 'creditLimit', format: fmt },
                  { label: 'Buffer', key: 'bufferAmount', format: fmt },
                  { label: 'Max Allowed', key: null, format: null },
                  { label: 'Payment Terms', key: 'paymentDeadlineDays', format: v => `${v} days` },
                ].map((row, ri) => (
                  <tr key={row.label} style={{ borderTop: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '10px 20px', color: '#6b7280', fontWeight: 600 }}>{row.label}</td>
                    {levels.map(l => (
                      <td key={l.id} style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 700, color: '#111827', fontVariantNumeric: 'tabular-nums' }}>
                        {row.key === null
                          ? fmt(Number(l.creditLimit) + Number(l.bufferAmount))
                          : row.format(l[row.key])
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cards grid */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: 280, background: '#f1f5f9', borderRadius: 16 }} />
          ))}
        </div>
      ) : isError ? (
        <div style={{ padding: '48px', textAlign: 'center', color: '#dc2626' }}>⚠️ {error?.message}</div>
      ) : levels.length === 0 ? (
        <div style={{ padding: '64px 24px', textAlign: 'center', background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: 40, margin: '0 0 12px' }}>🏅</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No trust levels yet</p>
          <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 20px' }}>Create your first tier to assign credit limits to customers.</p>
          {hasPermission('TRUSTLEVEL_CREATE') && (
            <button
              onClick={() => navigate('/trust-levels/new')}
              style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            >
              + Add Trust Level
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {levels.map((level, idx) => (
            <TrustLevelCard
              key={level.id}
              level={level}
              idx={idx}
              canManage={canManage}
              onView={(id) => navigate(`/trust-levels/${id}`)}
              onEdit={(id) => navigate(`/trust-levels/${id}/edit`)}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TrustLevelList;
