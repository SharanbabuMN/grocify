import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useCustomer, useCreateCustomer, useUpdateCustomer } from './services/useCustomers';
import { useGetTrustLevels } from '../trust-level/services/useTrustLevels';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const C = {
  indigo:   '#4f46e5',
  indigoBg: '#eef2ff',
  indigoBorder: '#c7d2fe',
  green:    '#059669',
  greenBg:  '#d1fae5',
  red:      '#dc2626',
  redBg:    '#fef2f2',
  amber:    '#d97706',
  amberBg:  '#fef3c7',
  gray50:   '#f9fafb',
  gray100:  '#f3f4f6',
  gray200:  '#e5e7eb',
  gray300:  '#d1d5db',
  gray400:  '#9ca3af',
  gray600:  '#4b5563',
  gray700:  '#374151',
  gray900:  '#111827',
};

/* ─── Reusable atoms ────────────────────────────────────────────────── */

const SectionCard = ({ icon, title, description, children }) => (
  <div style={{
    background: '#fff', borderRadius: 16, border: `1px solid ${C.gray200}`,
    boxShadow: '0 1px 6px rgba(0,0,0,0.05)', overflow: 'hidden',
  }}>
    <div style={{
      padding: '18px 24px', borderBottom: `1px solid ${C.gray100}`,
      background: C.gray50, display: 'flex', alignItems: 'flex-start', gap: 14,
    }}>
      <span style={{ fontSize: 22, lineHeight: 1 }}>{icon}</span>
      <div>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: C.gray900 }}>{title}</p>
        {description && (
          <p style={{ margin: '3px 0 0', fontSize: 12, color: C.gray400, lineHeight: 1.4 }}>{description}</p>
        )}
      </div>
    </div>
    <div style={{ padding: '22px 24px' }}>{children}</div>
  </div>
);

const FieldGrid = ({ cols = 2, children }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: '16px 20px',
  }}>
    {children}
  </div>
);

const Field = ({ label, required, error, hint, span = 1, children }) => (
  <div style={{ gridColumn: span > 1 ? `span ${span}` : undefined }}>
    <label style={{
      display: 'flex', alignItems: 'center', gap: 4,
      fontSize: 12, fontWeight: 700, color: C.gray700,
      marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em',
    }}>
      {label}
      {required && <span style={{ color: C.red, fontSize: 14, lineHeight: 1 }}>*</span>}
    </label>
    {children}
    {hint && !error && (
      <p style={{ margin: '5px 0 0', fontSize: 11, color: C.gray400 }}>{hint}</p>
    )}
    {error && (
      <p style={{ margin: '5px 0 0', fontSize: 11, color: C.red, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>⚠</span> {error}
      </p>
    )}
  </div>
);

const useInputStyle = (hasError, extraStyle = {}) => ({
  width: '100%',
  padding: '10px 12px',
  borderRadius: 9,
  border: `1.5px solid ${hasError ? '#fca5a5' : C.gray200}`,
  background: hasError ? '#fff8f8' : '#fff',
  fontSize: 13,
  color: C.gray900,
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  ...extraStyle,
});

const InputWithIcon = ({ icon, error, children }) => (
  <div style={{ position: 'relative' }}>
    {icon && (
      <span style={{
        position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
        fontSize: 15, pointerEvents: 'none',
      }}>
        {icon}
      </span>
    )}
    {React.cloneElement(children, {
      style: {
        ...children.props.style,
        paddingLeft: icon ? 34 : undefined,
      },
    })}
  </div>
);

/* ─── Trust Level Cards ─────────────────────────────────────────────── */

// Generate a consistent accent per trust level name
const TIER_ACCENTS = [
  { bg: '#fef3c7', border: '#fde68a', color: '#92400e', icon: '🥇' },
  { bg: '#f1f5f9', border: '#cbd5e1', color: '#475569', icon: '🥈' },
  { bg: '#fef2f2', border: '#fecaca', color: '#991b1b', icon: '🥉' },
  { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8', icon: '💎' },
  { bg: '#f0fdf4', border: '#bbf7d0', color: '#166534', icon: '⭐' },
  { bg: '#faf5ff', border: '#e9d5ff', color: '#7c3aed', icon: '✨' },
];

const TrustLevelCard = ({ level, isSelected, onSelect, idx }) => {
  const accent = TIER_ACCENTS[idx % TIER_ACCENTS.length];
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(level.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: '100%',
        padding: '14px 16px',
        borderRadius: 12,
        border: isSelected
          ? `2px solid ${C.indigo}`
          : `1.5px solid ${hovered ? accent.border : C.gray200}`,
        background: isSelected ? C.indigoBg : hovered ? accent.bg : '#fff',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s',
        position: 'relative',
        boxShadow: isSelected ? `0 0 0 3px ${C.indigoBorder}` : 'none',
      }}
    >
      {isSelected && (
        <span style={{
          position: 'absolute', top: 10, right: 10,
          width: 20, height: 20, borderRadius: '50%',
          background: C.indigo, color: '#fff',
          fontSize: 11, fontWeight: 800,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>✓</span>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: accent.bg, border: `1px solid ${accent.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>
          {accent.icon}
        </span>
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: isSelected ? C.indigo : C.gray900 }}>
            {level.name}
          </p>
          {level.description && (
            <p style={{ margin: '2px 0 0', fontSize: 11, color: C.gray400, lineHeight: 1.3 }}>
              {level.description}
            </p>
          )}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{ background: 'rgba(0,0,0,0.04)', borderRadius: 7, padding: '7px 10px' }}>
          <p style={{ margin: 0, fontSize: 10, color: C.gray400, fontWeight: 700, textTransform: 'uppercase' }}>Limit</p>
          <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 800, color: isSelected ? C.indigo : C.gray900, fontVariantNumeric: 'tabular-nums' }}>
            ₹{Number(level.creditLimit).toLocaleString('en-IN')}
          </p>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.04)', borderRadius: 7, padding: '7px 10px' }}>
          <p style={{ margin: 0, fontSize: 10, color: C.gray400, fontWeight: 700, textTransform: 'uppercase' }}>Terms</p>
          <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 800, color: isSelected ? C.indigo : C.gray900 }}>
            {level.paymentDeadlineDays}d
          </p>
        </div>
      </div>
    </button>
  );
};

/* ─── Credit Summary Panel ──────────────────────────────────────────── */

const CreditSummaryPanel = ({ selectedLevel }) => {
  if (!selectedLevel) {
    return (
      <div style={{
        border: `1.5px dashed ${C.gray200}`, borderRadius: 14,
        padding: '28px 20px', textAlign: 'center',
      }}>
        <span style={{ fontSize: 32 }}>🎯</span>
        <p style={{ margin: '10px 0 4px', fontSize: 13, fontWeight: 700, color: C.gray700 }}>
          No tier selected
        </p>
        <p style={{ margin: 0, fontSize: 12, color: C.gray400, lineHeight: 1.5 }}>
          Select a trust level on the left to preview credit terms.
        </p>
      </div>
    );
  }

  const maxAllowed = Number(selectedLevel.creditLimit) + Number(selectedLevel.bufferAmount || 0);

  const rows = [
    { label: 'Trust Tier', value: selectedLevel.name, accent: C.indigo },
    { label: 'Credit Limit', value: `₹${Number(selectedLevel.creditLimit).toLocaleString('en-IN')}`, accent: C.gray900 },
    { label: 'Buffer Amount', value: `₹${Number(selectedLevel.bufferAmount || 0).toLocaleString('en-IN')}`, accent: C.amber },
    { label: 'Max Allowed', value: `₹${maxAllowed.toLocaleString('en-IN')}`, accent: C.indigo, bold: true },
    { label: 'Payment Terms', value: `${selectedLevel.paymentDeadlineDays} days`, accent: C.gray900 },
  ];

  return (
    <div style={{
      background: 'linear-gradient(160deg, #1e1b4b 0%, #312e81 100%)',
      borderRadius: 14, padding: '20px', color: '#fff',
    }}>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 9,
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>
          🛡️
        </div>
        <div>
          <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Credit Summary
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 14, fontWeight: 800, color: '#fff' }}>
            {selectedLevel.name} Tier
          </p>
        </div>
      </div>

      {/* Limit bar */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Credit Utilization Cap</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#fff' }}>
            ₹{maxAllowed.toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ height: 6, background: 'rgba(255,255,255,0.15)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${Math.min((Number(selectedLevel.creditLimit) / maxAllowed) * 100, 100)}%`,
            background: 'linear-gradient(90deg, #818cf8, #a5b4fc)',
            borderRadius: 3, transition: 'width 0.4s ease',
          }} />
        </div>
        <p style={{ margin: '5px 0 0', fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>
          Base limit / Max (with buffer)
        </p>
      </div>

      {/* Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map(({ label, value, bold }) => (
          <div key={label} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 10px', borderRadius: 8,
            background: bold ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
          }}>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>{label}</span>
            <span style={{ fontSize: 13, fontWeight: bold ? 900 : 700, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Status badge */}
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <span style={{
          display: 'inline-block', padding: '5px 14px', borderRadius: 20,
          background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)',
          fontSize: 11, fontWeight: 700, color: '#6ee7b7',
        }}>
          ● Active & Available
        </span>
      </div>
    </div>
  );
};

/* ─── Skeleton loader ───────────────────────────────────────────────── */

const SkeletonBox = ({ w = '100%', h = 14, radius = 6 }) => (
  <div style={{
    width: w, height: h, borderRadius: radius,
    background: 'linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
  }} />
);

/* ─── Toast ─────────────────────────────────────────────────────────── */

const Toast = ({ message, type = 'success', onHide }) => {
  useEffect(() => {
    const t = setTimeout(onHide, 3000);
    return () => clearTimeout(t);
  }, [onHide]);

  return (
    <div style={{
      position: 'fixed', bottom: 96, right: 24, zIndex: 9999,
      background: type === 'success' ? '#059669' : '#dc2626',
      color: '#fff', padding: '14px 20px', borderRadius: 12,
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      display: 'flex', alignItems: 'center', gap: 10,
      fontSize: 13, fontWeight: 700,
      animation: 'slideUp 0.3s ease',
    }}>
      <span style={{ fontSize: 18 }}>{type === 'success' ? '✓' : '⚠'}</span>
      {message}
    </div>
  );
};

/* ─── Main Form ─────────────────────────────────────────────────────── */

const CustomerForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [selectedTrustLevelId, setSelectedTrustLevelId] = useState('');
  const [toast, setToast] = useState(null);
  const [formError, setFormError] = useState('');
  const [notes, setNotes] = useState('');
  const topRef = useRef(null);

  const { data: customer, isLoading: isLoadingCustomer } = useCustomer(id);
  const { data: trustLevelsResponse, isLoading: isLoadingTrust } = useGetTrustLevels({ isActive: true });
  const trustLevels = trustLevelsResponse?.data || [];

  const selectedLevel = trustLevels.find(l => l.id === selectedTrustLevelId) || null;

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const isSaving = createMutation.isPending || updateMutation.isPending ||
                   createMutation.isLoading || updateMutation.isLoading;

  const {
    register, handleSubmit, reset, setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '', phone: '', alternatePhone: '', email: '',
      addressLine1: '', addressLine2: '', city: '', state: '',
      postalCode: '', country: '',
    },
  });

  // Focus top on mount
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Pre-fill edit mode
  useEffect(() => {
    if (isEditing && customer) {
      reset({
        name: customer.name || '',
        phone: customer.phone || '',
        alternatePhone: customer.alternatePhone || '',
        email: customer.email || '',
        addressLine1: customer.addressLine1 || '',
        addressLine2: customer.addressLine2 || '',
        city: customer.city || '',
        state: customer.state || '',
        postalCode: customer.postalCode || '',
        country: customer.country || '',
      });
      setNotes(customer.notes || '');
      if (customer.trustLevel?.id) setSelectedTrustLevelId(customer.trustLevel.id);
    }
  }, [isEditing, customer, reset]);

  // Auto-select first trust level on create if none chosen
  useEffect(() => {
    if (!isEditing && !selectedTrustLevelId && trustLevels.length > 0) {
      setSelectedTrustLevelId(trustLevels[0].id);
    }
  }, [trustLevels, isEditing, selectedTrustLevelId]);

  const onSubmit = (data) => {
    if (!selectedTrustLevelId) {
      setFormError('Please select a trust level to continue.');
      return;
    }
    setFormError('');

    // Only send backend-accepted fields (schema is .strict())
    const payload = {
      name: data.name,
      phone: data.phone,
      alternatePhone: data.alternatePhone || undefined,
      email: data.email || undefined,
      trustLevelId: selectedTrustLevelId,
      notes: notes || undefined,
      addressLine1: data.addressLine1 || undefined,
      addressLine2: data.addressLine2 || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      postalCode: data.postalCode || undefined,
      country: data.country || undefined,
    };

    if (isEditing) {
      updateMutation.mutate({ id, data: payload }, {
        onSuccess: () => {
          setToast({ message: 'Customer updated successfully!', type: 'success' });
          setTimeout(() => navigate(`/customers/${id}`), 1500);
        },
        onError: (err) => {
          setFormError(err.response?.data?.message || 'Failed to update customer. Please review the fields.');
        },
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: (res) => {
          const newId = res?.data?.id;
          setToast({ message: 'Customer registered successfully!', type: 'success' });
          setTimeout(() => navigate(newId ? `/customers/${newId}` : '/customers'), 1500);
        },
        onError: (err) => {
          setFormError(err.response?.data?.message || 'Failed to register customer. Please review the fields.');
        },
      });
    }
  };

  const inputStyle = (hasError) => ({
    width: '100%', padding: '10px 12px', borderRadius: 9,
    border: `1.5px solid ${hasError ? '#fca5a5' : C.gray200}`,
    background: hasError ? '#fff8f8' : '#fff',
    fontSize: 13, color: C.gray900, outline: 'none', boxSizing: 'border-box',
  });

  const focusStyle = (e, hasError) => {
    e.target.style.borderColor = hasError ? '#fca5a5' : C.indigo;
    e.target.style.boxShadow = `0 0 0 3px ${hasError ? 'rgba(220,38,38,0.1)' : 'rgba(79,70,229,0.12)'}`;
  };
  const blurStyle = (e, hasError) => {
    e.target.style.borderColor = hasError ? '#fca5a5' : C.gray200;
    e.target.style.boxShadow = 'none';
  };

  if (isEditing && isLoadingCustomer) {
    return (
      <div style={{ padding: '24px 28px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ background: '#fff', borderRadius: 16, border: `1px solid ${C.gray200}`, padding: '24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <SkeletonBox h={20} w="40%" />
              <SkeletonBox h={14} w="60%" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                <SkeletonBox h={40} radius={9} />
                <SkeletonBox h={40} radius={9} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Animations */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      <div ref={topRef} style={{ padding: '24px 28px 100px', maxWidth: 960, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>

        {/* ─── Page Header ──────────────────────────────────────── */}
        <div style={{ marginBottom: 28 }}>
          <nav style={{ fontSize: 12, color: C.gray400, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link to="/customers" style={{ color: C.gray400, textDecoration: 'none' }}>Customers</Link>
            <span>›</span>
            <span style={{ color: C.gray900, fontWeight: 600 }}>
              {isEditing ? 'Edit Customer' : 'New Customer'}
            </span>
          </nav>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14, flexShrink: 0,
              background: `linear-gradient(135deg, ${C.indigo}, #7c3aed)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, boxShadow: '0 4px 14px rgba(79,70,229,0.3)',
            }}>
              👤
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: C.gray900, letterSpacing: '-0.02em' }}>
                {isEditing ? 'Edit Customer' : 'Add New Customer'}
              </h1>
              <p style={{ margin: '5px 0 0', fontSize: 13, color: C.gray400, lineHeight: 1.5 }}>
                {isEditing
                  ? "Update the customer's profile, contact details, and credit settings."
                  : 'Register a new customer who can purchase products on credit from your store.'}
              </p>
            </div>
          </div>
        </div>

        {/* ─── Top-level error ──────────────────────────────────── */}
        {formError && (
          <div style={{
            marginBottom: 20, padding: '14px 18px', borderRadius: 12,
            background: '#fff5f5', border: `1.5px solid #fca5a5`,
            display: 'flex', alignItems: 'flex-start', gap: 12, animation: 'fadeIn 0.2s ease',
          }}>
            <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.red }}>Unable to save customer</p>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: '#7f1d1d' }}>{formError}</p>
            </div>
            <button
              onClick={() => setFormError('')}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: C.gray400, fontSize: 18, lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* ─── 1. Customer Information ────────────────────── */}
            <SectionCard
              icon="👤"
              title="Customer Information"
              description="Basic identity information for this customer account."
            >
              <FieldGrid cols={2}>
                <Field label="Full Name" required error={errors.name?.message} span={2}>
                  <InputWithIcon icon="🧑">
                    <input
                      {...register('name', {
                        required: 'Full name is required',
                        minLength: { value: 2, message: 'At least 2 characters' },
                      })}
                      placeholder="e.g. Ramesh Kumar"
                      style={inputStyle(!!errors.name)}
                      onFocus={e => focusStyle(e, !!errors.name)}
                      onBlur={e => blurStyle(e, !!errors.name)}
                    />
                  </InputWithIcon>
                </Field>
              </FieldGrid>
            </SectionCard>

            {/* ─── 2. Contact Information ─────────────────────── */}
            <SectionCard
              icon="📞"
              title="Contact Information"
              description="Phone and email details used for payment reminders and collections."
            >
              <FieldGrid cols={2}>
                <Field label="Primary Phone" required error={errors.phone?.message}
                  hint="Used for WhatsApp reminders and OTP">
                  <InputWithIcon icon="📱">
                    <input
                      {...register('phone', {
                        required: 'Phone number is required',
                        minLength: { value: 5, message: 'Enter a valid phone number' },
                        pattern: { value: /^[+\d\s\-()]{5,20}$/, message: 'Invalid phone number' },
                      })}
                      type="tel"
                      placeholder="e.g. 98765 43210"
                      style={inputStyle(!!errors.phone)}
                      onFocus={e => focusStyle(e, !!errors.phone)}
                      onBlur={e => blurStyle(e, !!errors.phone)}
                    />
                  </InputWithIcon>
                </Field>

                <Field label="Alternate Phone" error={errors.alternatePhone?.message}
                  hint="Optional second contact number">
                  <InputWithIcon icon="📲">
                    <input
                      {...register('alternatePhone')}
                      type="tel"
                      placeholder="Optional"
                      style={inputStyle(!!errors.alternatePhone)}
                      onFocus={e => focusStyle(e, false)}
                      onBlur={e => blurStyle(e, false)}
                    />
                  </InputWithIcon>
                </Field>

                <Field label="Email Address" error={errors.email?.message} span={2}
                  hint="Optional — used for digital receipts">
                  <InputWithIcon icon="✉️">
                    <input
                      {...register('email', {
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                      })}
                      type="email"
                      placeholder="customer@email.com (optional)"
                      style={inputStyle(!!errors.email)}
                      onFocus={e => focusStyle(e, !!errors.email)}
                      onBlur={e => blurStyle(e, !!errors.email)}
                    />
                  </InputWithIcon>
                </Field>
              </FieldGrid>
            </SectionCard>

            {/* ─── 3. Credit Information ──────────────────────── */}
            <SectionCard
              icon="💳"
              title="Credit Information"
              description="Select the trust tier that determines this customer's credit limit and payment terms."
            >
              {isLoadingTrust ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ borderRadius: 12, border: `1px solid ${C.gray200}`, padding: 16 }}>
                      <SkeletonBox h={18} w="50%" />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                        <SkeletonBox h={40} radius={7} />
                        <SkeletonBox h={40} radius={7} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : trustLevels.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 20px', border: `1.5px dashed ${C.gray200}`, borderRadius: 12 }}>
                  <span style={{ fontSize: 36 }}>🏅</span>
                  <p style={{ margin: '12px 0 6px', fontSize: 14, fontWeight: 700, color: C.gray700 }}>No Trust Levels Found</p>
                  <p style={{ margin: '0 0 16px', fontSize: 13, color: C.gray400 }}>
                    You must create a trust level before registering customers.
                  </p>
                  <Link
                    to="/trust-levels/new"
                    style={{
                      display: 'inline-block', padding: '9px 18px', borderRadius: 8,
                      background: C.indigo, color: '#fff',
                      fontSize: 13, fontWeight: 700, textDecoration: 'none',
                    }}
                  >
                    Create Trust Level →
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
                  {/* Left: selectable cards */}
                  <div>
                    {!selectedTrustLevelId && (
                      <div style={{
                        marginBottom: 12, padding: '8px 12px', borderRadius: 8,
                        background: C.amberBg, border: `1px solid #fde68a`,
                        fontSize: 12, color: '#92400e', fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}>
                        ⚠ Select a trust level to continue
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {trustLevels.map((level, idx) => (
                        <TrustLevelCard
                          key={level.id}
                          level={level}
                          idx={idx}
                          isSelected={selectedTrustLevelId === level.id}
                          onSelect={setSelectedTrustLevelId}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Right: summary panel */}
                  <div style={{ position: 'sticky', top: 80 }}>
                    <CreditSummaryPanel selectedLevel={selectedLevel} />
                  </div>
                </div>
              )}
            </SectionCard>

            {/* ─── 4. Address ─────────────────────────────────── */}
            <SectionCard
              icon="📍"
              title="Address"
              description="Customer's home or business address. Used for collection visits if needed."
            >
              <FieldGrid cols={2}>
                <Field label="Address Line 1" span={2}>
                  <InputWithIcon icon="🏠">
                    <input
                      {...register('addressLine1')}
                      placeholder="Street, Building No., Shop No."
                      style={inputStyle(false)}
                      onFocus={e => focusStyle(e, false)}
                      onBlur={e => blurStyle(e, false)}
                    />
                  </InputWithIcon>
                </Field>
                <Field label="Address Line 2" span={2}>
                  <input
                    {...register('addressLine2')}
                    placeholder="Area, Landmark, Colony (optional)"
                    style={inputStyle(false)}
                    onFocus={e => focusStyle(e, false)}
                    onBlur={e => blurStyle(e, false)}
                  />
                </Field>
                <Field label="City">
                  <input
                    {...register('city')}
                    placeholder="e.g. Pune"
                    style={inputStyle(false)}
                    onFocus={e => focusStyle(e, false)}
                    onBlur={e => blurStyle(e, false)}
                  />
                </Field>
                <Field label="State">
                  <input
                    {...register('state')}
                    placeholder="e.g. Maharashtra"
                    style={inputStyle(false)}
                    onFocus={e => focusStyle(e, false)}
                    onBlur={e => blurStyle(e, false)}
                  />
                </Field>
                <Field label="PIN Code" hint="6-digit postal code">
                  <input
                    {...register('postalCode')}
                    placeholder="e.g. 411001"
                    style={inputStyle(false)}
                    onFocus={e => focusStyle(e, false)}
                    onBlur={e => blurStyle(e, false)}
                  />
                </Field>
                <Field label="Country">
                  <input
                    {...register('country')}
                    placeholder="India"
                    defaultValue="India"
                    style={inputStyle(false)}
                    onFocus={e => focusStyle(e, false)}
                    onBlur={e => blurStyle(e, false)}
                  />
                </Field>
              </FieldGrid>
            </SectionCard>

            {/* ─── 5. Additional Information ──────────────────── */}
            <SectionCard
              icon="📝"
              title="Additional Information"
              description="Internal notes about this customer visible only to staff."
            >
              <Field label="Notes" hint={`${notes.length}/500 characters`}>
                <textarea
                  value={notes}
                  onChange={e => {
                    if (e.target.value.length <= 500) setNotes(e.target.value);
                  }}
                  rows={4}
                  placeholder="e.g. Regular customer since 2020. Prefers cash payments. Referred by Mr. Sharma."
                  style={{
                    ...inputStyle(false),
                    resize: 'vertical',
                    lineHeight: 1.6,
                    minHeight: 96,
                  }}
                  onFocus={e => focusStyle(e, false)}
                  onBlur={e => blurStyle(e, false)}
                />
              </Field>
            </SectionCard>

          </div>
        </form>
      </div>

      {/* ─── Sticky Footer ──────────────────────────────────────── */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(10px)',
        borderTop: `1px solid ${C.gray200}`,
        padding: '14px 28px',
        display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.07)',
      }}>
        {/* Left side: required fields note */}
        <span style={{ fontSize: 12, color: C.gray400, marginRight: 'auto' }}>
          <span style={{ color: C.red }}>*</span> Required fields
        </span>

        <button
          type="button"
          onClick={() => navigate('/customers')}
          style={{
            padding: '10px 20px', borderRadius: 9,
            border: `1.5px solid ${C.gray200}`,
            background: '#fff', color: C.gray700,
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          Cancel
        </button>

        <button
          type="submit"
          form="customer-form"
          onClick={handleSubmit(onSubmit)}
          disabled={isSaving}
          style={{
            padding: '10px 28px', borderRadius: 9, border: 'none',
            background: isSaving ? '#a5b4fc' : `linear-gradient(135deg, ${C.indigo}, #7c3aed)`,
            color: '#fff', fontSize: 13, fontWeight: 800,
            cursor: isSaving ? 'not-allowed' : 'pointer',
            boxShadow: isSaving ? 'none' : '0 4px 14px rgba(79,70,229,0.35)',
            display: 'flex', alignItems: 'center', gap: 8,
            transition: 'all 0.15s',
            letterSpacing: '0.01em',
          }}
        >
          {isSaving ? (
            <>
              <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
              Saving…
            </>
          ) : (
            <>{isEditing ? '✓ Save Changes' : '👤 Register Customer'}</>
          )}
        </button>
      </div>

      {/* ─── Spinner animation ───────────────────────────────────── */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* ─── Toast ──────────────────────────────────────────────── */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onHide={() => setToast(null)}
        />
      )}
    </>
  );
};

export default CustomerForm;
