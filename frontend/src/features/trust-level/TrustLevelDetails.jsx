import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useGetTrustLevelById } from './services/useTrustLevels';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const MetricBlock = ({ label, value, valueColor = '#111827', highlight }) => (
  <div style={{
    flex: 1, padding: '18px 20px', textAlign: 'center',
    background: highlight ? 'linear-gradient(135deg, #eef2ff, #e0e7ff)' : '#fafafa',
    borderRadius: 10, border: `1px solid ${highlight ? '#c7d2fe' : '#f3f4f6'}`,
  }}>
    <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
    <p style={{ margin: '6px 0 0', fontSize: 24, fontWeight: 900, color: valueColor, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{value}</p>
  </div>
);

const TrustLevelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: trustLevelData, isLoading, isError, error } = useGetTrustLevelById(id);

  if (isLoading) {
    return <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>⏳ Loading…</div>;
  }

  if (isError) {
    return <div style={{ padding: '64px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>⚠️ {error?.message}</div>;
  }

  const tl = trustLevelData?.data;
  if (!tl) {
    return <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Trust level not found.</div>;
  }

  const maxAllowed = Number(tl.creditLimit) + Number(tl.bufferAmount);

  return (
    <div style={{ padding: '24px 28px', maxWidth: 800, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
          <Link to="/trust-levels" style={{ color: '#9ca3af', textDecoration: 'none' }}>Trust Levels</Link>
          <span style={{ margin: '0 8px' }}>›</span>
          <span style={{ color: '#111827', fontWeight: 600 }}>{tl.name}</span>
        </nav>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>{tl.name}</h1>
              <span style={{
                padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                background: tl.isActive ? '#d1fae5' : '#fee2e2',
                color: tl.isActive ? '#065f46' : '#991b1b',
              }}>
                {tl.isActive ? '● Active' : '○ Inactive'}
              </span>
            </div>
            {tl.description && (
              <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>{tl.description}</p>
            )}
          </div>
          <button
            onClick={() => navigate(`/trust-levels/${tl.id}/edit`)}
            style={{
              padding: '8px 16px', borderRadius: 8, border: '1.5px solid #e5e7eb',
              background: '#fff', color: '#374151', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            ✏️ Edit
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <MetricBlock label="Credit Limit" value={fmt(tl.creditLimit)} />
        <MetricBlock label="Buffer Amount" value={fmt(tl.bufferAmount)} />
        <MetricBlock label="Max Allowed" value={fmt(maxAllowed)} valueColor="#4f46e5" highlight />
        <MetricBlock label="Payment Terms" value={`${tl.paymentDeadlineDays}d`} />
      </div>

      {/* Customers assigned */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '16px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>Assigned Customers</p>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#6b7280' }}>
              Customers currently on this trust tier
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 32, fontWeight: 900, color: '#4f46e5' }}>
              {tl._count?.customers ?? 0}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>customers</p>
          </div>
        </div>
        {(tl._count?.customers ?? 0) > 0 && (
          <div style={{ marginTop: 12 }}>
            <Link
              to={`/customers?trustLevelId=${tl.id}`}
              style={{ fontSize: 12, color: '#4f46e5', fontWeight: 700, textDecoration: 'none' }}
            >
              View assigned customers →
            </Link>
          </div>
        )}
      </div>

      {/* Metadata */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: '16px 20px' }}>
        <p style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Metadata
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[
            { label: 'Created', value: formatDate(tl.createdAt) },
            { label: 'Last Updated', value: formatDate(tl.updatedAt) },
            { label: 'ID', value: tl.id?.slice(0, 8) + '…', mono: true },
          ].map(({ label, value, mono }) => (
            <div key={label}>
              <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase' }}>{label}</p>
              <p style={{ margin: '4px 0 0', fontSize: 12, color: '#374151', fontFamily: mono ? 'monospace' : 'inherit', fontWeight: 600 }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustLevelDetails;
