import React, { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useToggleUserStatus, useResetUserPassword } from './services/useUsers';
import { useForm } from 'react-hook-form';

const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const formatLastLogin = (user) => {
  if (!user.lastLogin) return { text: 'Never', sub: null };
  const d = new Date(user.lastLogin);
  return {
    text: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    sub: user.lastLoginIp ? `IP: ${user.lastLoginIp}` : null,
  };
};

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: 8,
  border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
  outline: 'none', boxSizing: 'border-box', background: '#fff',
};

const FieldLabel = ({ children, required }) => (
  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
    {children}{required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
  </label>
);

const Modal = ({ title, subtitle, onClose, children }) => (
  <div
    style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}
    onClick={e => e.target === e.currentTarget && onClose()}
  >
    <div style={{
      background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb',
      boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      maxWidth: 440, width: '100%', overflow: 'hidden',
      animation: 'slideUp 0.2s ease',
    }}>
      <div style={{ padding: '20px 22px', borderBottom: '1px solid #f3f4f6' }}>
        <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>{title}</p>
        {subtitle && <p style={{ margin: '3px 0 0', fontSize: 13, color: '#9ca3af' }}>{subtitle}</p>}
      </div>
      <div style={{ padding: '20px 22px' }}>{children}</div>
    </div>
  </div>
);

const FormField = ({ label, required, error, children }) => (
  <div style={{ marginBottom: 14 }}>
    <FieldLabel required={required}>{label}</FieldLabel>
    {children}
    {error && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#dc2626' }}>{error}</p>}
  </div>
);

const UserList = () => {
  const { data: users, isLoading, error } = useUsers();
  const createMutation   = useCreateUser();
  const updateMutation   = useUpdateUser();
  const toggleMutation   = useToggleUserStatus();
  const resetPwMutation  = useResetUserPassword();

  const [activeModal, setActiveModal]   = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formError, setFormError]       = useState('');
  const [successMsg, setSuccessMsg]     = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const openCreate = () => {
    reset({ name: '', email: '', phone: '', password: '' });
    setFormError(''); setSuccessMsg('');
    setActiveModal('create');
  };

  const openEdit = (user) => {
    reset({ name: user.name, email: user.email, phone: user.phone || '' });
    setSelectedUser(user); setFormError(''); setSuccessMsg('');
    setActiveModal('edit');
  };

  const openResetPw = (user) => {
    reset({ password: '' });
    setSelectedUser(user); setFormError(''); setSuccessMsg('');
    setActiveModal('reset-password');
  };

  const closeModal = () => {
    setActiveModal(null); setSelectedUser(null); setFormError('');
  };

  const showSuccess = (msg, then) => {
    setSuccessMsg(msg);
    setTimeout(() => { setSuccessMsg(''); then?.(); }, 1800);
  };

  const handleCreateSubmit = (data) => {
    setFormError('');
    createMutation.mutate(data, {
      onSuccess: () => showSuccess('Staff member added!', closeModal),
      onError: (err) => setFormError(err.response?.data?.message || 'Failed to create user.'),
    });
  };

  const handleEditSubmit = (data) => {
    setFormError('');
    updateMutation.mutate({ id: selectedUser.id, ...data }, {
      onSuccess: () => showSuccess('Details updated!', closeModal),
      onError: (err) => setFormError(err.response?.data?.message || 'Failed to update user.'),
    });
  };

  const handleResetPwSubmit = (data) => {
    setFormError('');
    resetPwMutation.mutate({ id: selectedUser.id, password: data.password }, {
      onSuccess: () => showSuccess('Password reset!', closeModal),
      onError: (err) => setFormError(err.response?.data?.message || 'Failed to reset password.'),
    });
  };

  const handleToggle = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (!confirm(`Set ${user.name} to ${newStatus}?`)) return;
    toggleMutation.mutate({ id: user.id, status: newStatus }, {
      onError: (err) => alert(err.response?.data?.message || 'Failed to update status.'),
    });
  };

  if (isLoading) {
    return (
      <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⏳ Loading users…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        ⚠️ {error.message}
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1300, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>User Management</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
            Manage staff access and credentials for your store
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{
            padding: '9px 18px', borderRadius: 9, border: 'none',
            background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.25)',
          }}
        >
          + Add Staff Member
        </button>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {/* Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '52px 1fr 180px 100px 90px 160px 140px',
          padding: '11px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['', 'Name', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: i === 6 ? 'right' : 'left',
            }}>{h}</span>
          ))}
        </div>

        {/* Rows */}
        {(users || []).map((user, idx) => {
          const ini = initials(user.name);
          const isStaff = user.role?.name === 'STAFF';
          const isActive = user.status === 'ACTIVE';
          const login = formatLastLogin(user);

          return (
            <div
              key={user.id}
              style={{
                display: 'grid', gridTemplateColumns: '52px 1fr 180px 100px 90px 160px 140px',
                padding: '13px 20px', alignItems: 'center',
                borderBottom: idx < (users.length - 1) ? '1px solid #f9fafb' : 'none',
              }}
            >
              {/* Avatar */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: user.role?.name === 'OWNER' ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' :
                  user.role?.name === 'SUPER_ADMIN' ? 'linear-gradient(135deg, #0c4a6e, #075985)' :
                  'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#fff',
              }}>
                {ini}
              </div>

              {/* Name */}
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#111827' }}>{user.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>{user.phone || '—'}</p>
              </div>

              {/* Email */}
              <span style={{ fontSize: 12, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </span>

              {/* Role */}
              <span style={{
                display: 'inline-block', padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                background: user.role?.name === 'OWNER' ? '#f3e8ff' : user.role?.name === 'SUPER_ADMIN' ? '#e0f2fe' : '#eef2ff',
                color: user.role?.name === 'OWNER' ? '#7c3aed' : user.role?.name === 'SUPER_ADMIN' ? '#075985' : '#4f46e5',
              }}>
                {user.role?.name}
              </span>

              {/* Status toggle */}
              <button
                onClick={() => isStaff && handleToggle(user)}
                disabled={!isStaff}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                  border: 'none', cursor: isStaff ? 'pointer' : 'default',
                  background: isActive ? '#d1fae5' : '#fee2e2',
                  color: isActive ? '#065f46' : '#991b1b',
                  opacity: !isStaff ? 0.7 : 1,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: isActive ? '#10b981' : '#ef4444', flexShrink: 0 }} />
                {user.status}
              </button>

              {/* Last login */}
              <div>
                <p style={{ margin: 0, fontSize: 12, color: login.text === 'Never' ? '#9ca3af' : '#374151', fontStyle: login.text === 'Never' ? 'italic' : 'normal' }}>
                  {login.text}
                </p>
                {login.sub && <p style={{ margin: '2px 0 0', fontSize: 10, color: '#9ca3af' }}>{login.sub}</p>}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                {isStaff ? (
                  <>
                    <button
                      onClick={() => openEdit(user)}
                      style={{ padding: '5px 12px', borderRadius: 7, border: 'none', background: '#eef2ff', color: '#4f46e5', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => openResetPw(user)}
                      style={{ padding: '5px 12px', borderRadius: 7, border: 'none', background: '#fef3c7', color: '#92400e', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      Reset PW
                    </button>
                  </>
                ) : (
                  <span style={{ fontSize: 11, color: '#9ca3af', fontStyle: 'italic' }}>Protected</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Create / Edit Modal ────────────────────────────────── */}
      {(activeModal === 'create' || activeModal === 'edit') && (
        <Modal
          title={activeModal === 'create' ? 'Add Staff Member' : 'Edit Staff Member'}
          subtitle={activeModal === 'edit' ? `Editing ${selectedUser?.name}` : 'Create a new STAFF account'}
          onClose={closeModal}
        >
          {formError && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#fee2e2', color: '#991b1b', fontSize: 12, fontWeight: 600, marginBottom: 14, border: '1px solid #fca5a5' }}>
              ⚠️ {formError}
            </div>
          )}
          {successMsg && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#d1fae5', color: '#065f46', fontSize: 12, fontWeight: 600, marginBottom: 14 }}>
              ✓ {successMsg}
            </div>
          )}
          <form onSubmit={handleSubmit(activeModal === 'create' ? handleCreateSubmit : handleEditSubmit)}>
            <FormField label="Full Name" required error={errors.name?.message}>
              <input {...register('name', { required: 'Name is required' })} placeholder="Full name" style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </FormField>
            <FormField label="Email Address" required error={errors.email?.message}>
              <input {...register('email', { required: 'Email is required' })} type="email" placeholder="work@email.com" style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </FormField>
            <FormField label="Phone Number">
              <input {...register('phone')} type="tel" placeholder="Optional" style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
            </FormField>
            {activeModal === 'create' && (
              <FormField label="Password" required error={errors.password?.message}>
                <input
                  {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })}
                  type="password" placeholder="Min 6 characters"
                  style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </FormField>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
              <button type="button" onClick={closeModal} style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#4f46e5', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                {createMutation.isPending || updateMutation.isPending ? '⏳ Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ─── Reset Password Modal ───────────────────────────────── */}
      {activeModal === 'reset-password' && (
        <Modal
          title="Reset Password"
          subtitle={`Set a new password for ${selectedUser?.name}`}
          onClose={closeModal}
        >
          {formError && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#fee2e2', color: '#991b1b', fontSize: 12, fontWeight: 600, marginBottom: 14, border: '1px solid #fca5a5' }}>
              ⚠️ {formError}
            </div>
          )}
          {successMsg && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#d1fae5', color: '#065f46', fontSize: 12, fontWeight: 600, marginBottom: 14 }}>
              ✓ {successMsg}
            </div>
          )}
          <form onSubmit={handleSubmit(handleResetPwSubmit)}>
            <FormField label="New Password" required error={errors.password?.message}>
              <input
                {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })}
                type="password" placeholder="Min 6 characters"
                style={inputStyle} onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
              <button type="button" onClick={closeModal} style={{ padding: '9px 16px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" disabled={resetPwMutation.isPending} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#d97706', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                {resetPwMutation.isPending ? '⏳ Resetting…' : '🔑 Reset Password'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default UserList;
