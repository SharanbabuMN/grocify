import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomers, useUpdateCustomerStatus, useDeleteCustomer } from './services/useCustomers';
import { useAuth } from '../../context/AuthContext';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const STATUS_CONFIG = {
  ACTIVE:   { bg: '#d1fae5', color: '#065f46', dot: '#10b981' },
  BLOCKED:  { bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  INACTIVE: { bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.INACTIVE;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: cfg.bg, color: cfg.color,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%', background: cfg.dot,
        flexShrink: 0,
        animation: status === 'BLOCKED' ? 'pulse 1.5s infinite' : 'none',
      }} />
      {status}
    </span>
  );
};

const CustomerList = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const { data: result, isLoading } = useCustomers({ page, limit: 10, search, status: statusFilter });
  const updateStatusMutation = useUpdateCustomerStatus();
  const deleteMutation = useDeleteCustomer();

  const handleStatusToggle = (customer) => {
    const newStatus = customer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (!confirm(`Change ${customer.name}'s status to ${newStatus}?`)) return;
    updateStatusMutation.mutate({ id: customer.id, status: newStatus });
  };

  const handleDelete = (id, name) => {
    if (!confirm(`Delete customer "${name}"? This cannot be undone.`)) return;
    deleteMutation.mutate(id, {
      onError: (err) => alert(err.response?.data?.message || 'Failed to delete customer'),
    });
  };

  const customers = result?.data || [];
  const meta = result?.meta;

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* ─── Page Header ──────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Customers</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            {meta?.total != null ? `${meta.total} total customers` : 'Manage your customer accounts'}
          </p>
        </div>
        {hasPermission('CUSTOMER_CREATE') && (
          <button
            onClick={() => navigate('/customers/new')}
            style={{
              padding: '9px 18px', borderRadius: 9, border: 'none',
              background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.25)',
            }}
          >
            + Add Customer
          </button>
        )}
      </div>

      {/* ─── Filter Bar ───────────────────────────────────────────── */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
        padding: '14px 16px', marginBottom: 16,
        display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: '#9ca3af' }}>🔍</span>
          <input
            type="text"
            placeholder="Search name, phone or code…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{
              width: '100%', padding: '8px 12px 8px 34px', borderRadius: 8,
              border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
              outline: 'none', boxSizing: 'border-box',
            }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          style={{
            padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb',
            fontSize: 13, color: '#374151', background: '#fff', cursor: 'pointer', outline: 'none',
          }}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="BLOCKED">Blocked</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        {(search || statusFilter) && (
          <button
            onClick={() => { setSearch(''); setStatusFilter(''); setPage(1); }}
            style={{ fontSize: 12, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* ─── Table ────────────────────────────────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '48px 2fr 120px 130px 100px 1fr',
          padding: '11px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['', 'Customer', 'Phone', 'Trust Level', 'Status', 'Actions'].map((h, i) => (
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
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} style={{ height: 64, background: i % 2 === 0 ? '#fafafa' : '#fff', borderBottom: '1px solid #f9fafb', opacity: 0.6 }} />
          ))
        ) : customers.length === 0 ? (
          <div style={{ padding: '64px 24px', textAlign: 'center' }}>
            <p style={{ fontSize: 36, margin: '0 0 12px' }}>👥</p>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>No customers found</p>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 20px' }}>
              {search || statusFilter ? 'Try adjusting your filters.' : 'Add your first customer to get started.'}
            </p>
            {!search && !statusFilter && hasPermission('CUSTOMER_CREATE') && (
              <button
                onClick={() => navigate('/customers/new')}
                style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
              >
                + Add Customer
              </button>
            )}
          </div>
        ) : customers.map((customer, idx) => {
          const ini = initials(customer.name);
          return (
            <div
              key={customer.id}
              style={{
                display: 'grid', gridTemplateColumns: '48px 2fr 120px 130px 100px 1fr',
                padding: '13px 20px', alignItems: 'center',
                borderBottom: idx < customers.length - 1 ? '1px solid #f9fafb' : 'none',
                cursor: 'pointer', transition: 'background 0.12s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onClick={() => navigate(`/customers/${customer.id}`)}
            >
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0,
              }}>
                {ini}
              </div>

              {/* Name + code */}
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>{customer.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>{customer.customerCode}</p>
              </div>

              {/* Phone */}
              <span style={{ fontSize: 13, color: '#6b7280' }}>{customer.phone}</span>

              {/* Trust Level */}
              <span style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: '#eef2ff', color: '#4f46e5',
              }}>
                {customer.trustLevel?.name || '—'}
              </span>

              {/* Status */}
              <StatusBadge status={customer.status} />

              {/* Actions */}
              <div
                style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}
                onClick={e => e.stopPropagation()}
              >
                {hasPermission('CUSTOMER_UPDATE') && (
                  <button
                    onClick={() => navigate(`/customers/${customer.id}/edit`)}
                    style={{ fontSize: 12, color: '#4f46e5', background: '#eef2ff', border: 'none', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
                  >
                    Edit
                  </button>
                )}
                {hasPermission('CUSTOMER_UPDATE') && (
                  <button
                    onClick={() => handleStatusToggle(customer)}
                    style={{
                      fontSize: 12, fontWeight: 600, border: 'none', padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
                      background: customer.status === 'ACTIVE' ? '#fff5f5' : '#d1fae5',
                      color: customer.status === 'ACTIVE' ? '#dc2626' : '#065f46',
                    }}
                  >
                    {customer.status === 'ACTIVE' ? 'Block' : 'Activate'}
                  </button>
                )}
                {hasPermission('CUSTOMER_DELETE') && (
                  <button
                    onClick={() => handleDelete(customer.id, customer.name)}
                    style={{ fontSize: 12, color: '#dc2626', background: '#fff5f5', border: 'none', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Pagination ───────────────────────────────────────────── */}
      {meta && meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>
            Page {page} of {meta.totalPages} · {meta.total} customers
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: page === 1 ? '#f9fafb' : '#fff',
                color: page === 1 ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: page === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              ← Prev
            </button>
            <button
              disabled={page === meta.totalPages}
              onClick={() => setPage(p => p + 1)}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: page === meta.totalPages ? '#f9fafb' : '#fff',
                color: page === meta.totalPages ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: page === meta.totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerList;
