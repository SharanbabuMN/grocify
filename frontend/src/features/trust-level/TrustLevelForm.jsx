import React, { useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useGetTrustLevelById, useCreateTrustLevel, useUpdateTrustLevel } from './services/useTrustLevels';

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: 8,
  border: '1.5px solid #e5e7eb', fontSize: 13, color: '#111827',
  outline: 'none', boxSizing: 'border-box', background: '#fff',
};

const errorInputStyle = { ...inputStyle, borderColor: '#fca5a5', background: '#fff5f5' };

const FieldLabel = ({ children, required }) => (
  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>
    {children}
    {required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
  </label>
);

const FieldError = ({ message }) =>
  message ? <p style={{ margin: '4px 0 0', fontSize: 11, color: '#dc2626' }}>{message}</p> : null;

const TrustLevelForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { data: trustLevelData, isLoading: isFetching } = useGetTrustLevelById(id);
  const createMutation = useCreateTrustLevel();
  const updateMutation = useUpdateTrustLevel();

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: '', description: '', creditLimit: '', bufferAmount: '', paymentDeadlineDays: 30,
    },
  });

  const creditLimit   = Number(watch('creditLimit') || 0);
  const bufferAmount  = Number(watch('bufferAmount') || 0);
  const maxAllowed    = creditLimit + bufferAmount;
  const bufferWarning = bufferAmount > creditLimit;

  useEffect(() => {
    if (isEditMode && trustLevelData?.data) {
      const tl = trustLevelData.data;
      reset({
        name: tl.name,
        description: tl.description || '',
        creditLimit: Number(tl.creditLimit),
        bufferAmount: Number(tl.bufferAmount),
        paymentDeadlineDays: Number(tl.paymentDeadlineDays),
      });
    }
  }, [isEditMode, trustLevelData, reset]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      creditLimit: Number(data.creditLimit),
      bufferAmount: Number(data.bufferAmount),
      paymentDeadlineDays: Number(data.paymentDeadlineDays),
    };

    if (payload.bufferAmount > payload.creditLimit) {
      alert('Buffer amount cannot exceed the credit limit.');
      return;
    }

    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({ id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate('/trust-levels');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save trust level.');
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending ||
                   createMutation.isLoading || updateMutation.isLoading;

  if (isEditMode && isFetching) {
    return <div style={{ padding: '64px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>⏳ Loading…</div>;
  }

  return (
    <div style={{ padding: '24px 28px', maxWidth: 720, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <nav style={{ fontSize: 12, color: '#9ca3af', marginBottom: 10 }}>
          <Link to="/trust-levels" style={{ color: '#9ca3af', textDecoration: 'none' }}>Trust Levels</Link>
          <span style={{ margin: '0 8px' }}>›</span>
          <span style={{ color: '#111827', fontWeight: 600 }}>
            {isEditMode ? 'Edit Trust Level' : 'New Trust Level'}
          </span>
        </nav>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>
          {isEditMode ? 'Edit Trust Level' : 'Create Trust Level'}
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
          Configure credit limits and payment terms for this tier.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ─── Basic Info ─────────────────────────────────────── */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '20px 22px' }}>
            <p style={{ margin: '0 0 16px', fontSize: 12, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Basic Information
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <FieldLabel required>Tier Name</FieldLabel>
                <input
                  {...register('name', { required: 'Name is required' })}
                  placeholder="e.g. Gold, Silver, Platinum…"
                  style={errors.name ? errorInputStyle : inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = errors.name ? '#fca5a5' : '#e5e7eb'}
                />
                <FieldError message={errors.name?.message} />
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <textarea
                  {...register('description')}
                  rows={2}
                  placeholder="Internal notes about this tier (optional)…"
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>
          </div>

          {/* ─── Credit Configuration ───────────────────────────── */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '20px 22px' }}>
            <p style={{ margin: '0 0 16px', fontSize: 12, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Credit Configuration
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <FieldLabel required>Credit Limit (₹)</FieldLabel>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>₹</span>
                  <input
                    type="number" min="1"
                    {...register('creditLimit', { required: 'Required', min: { value: 1, message: 'Must be > 0' } })}
                    placeholder="e.g. 10000"
                    style={{ ...( errors.creditLimit ? errorInputStyle : inputStyle), paddingLeft: 28 }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = errors.creditLimit ? '#fca5a5' : '#e5e7eb'}
                  />
                </div>
                <FieldError message={errors.creditLimit?.message} />
              </div>
              <div>
                <FieldLabel required>Buffer Amount (₹)</FieldLabel>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>₹</span>
                  <input
                    type="number" min="0"
                    {...register('bufferAmount', { required: 'Required', min: { value: 0, message: 'Cannot be negative' } })}
                    placeholder="e.g. 2000"
                    style={{ ...(errors.bufferAmount || bufferWarning ? errorInputStyle : inputStyle), paddingLeft: 28 }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = (errors.bufferAmount || bufferWarning) ? '#fca5a5' : '#e5e7eb'}
                  />
                </div>
                <FieldError message={errors.bufferAmount?.message} />
                {bufferWarning && (
                  <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0', fontWeight: 600 }}>
                    ⚠️ Buffer cannot exceed credit limit
                  </p>
                )}
              </div>

              {/* Max allowed callout */}
              <div style={{ gridColumn: '1 / 3' }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 16px', borderRadius: 10,
                  background: bufferWarning ? '#fff5f5' : '#eef2ff',
                  border: `1.5px solid ${bufferWarning ? '#fca5a5' : '#c7d2fe'}`,
                }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, color: bufferWarning ? '#dc2626' : '#4f46e5', fontWeight: 700, textTransform: 'uppercase' }}>
                      Maximum Allowed Credit
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#6b7280' }}>
                      Credit Limit + Buffer Amount
                    </p>
                  </div>
                  <p style={{ margin: 0, fontSize: 24, fontWeight: 900, color: bufferWarning ? '#dc2626' : '#4f46e5', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{maxAllowed.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Payment terms */}
              <div style={{ gridColumn: '1 / 3' }}>
                <FieldLabel required>Payment Deadline (Days)</FieldLabel>
                <input
                  type="number" min="1" max="365"
                  {...register('paymentDeadlineDays', {
                    required: 'Required',
                    min: { value: 1, message: 'At least 1 day' },
                    max: { value: 365, message: 'Max 365 days' },
                  })}
                  style={errors.paymentDeadlineDays ? errorInputStyle : inputStyle}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = errors.paymentDeadlineDays ? '#fca5a5' : '#e5e7eb'}
                />
                <FieldError message={errors.paymentDeadlineDays?.message} />
                <p style={{ margin: '5px 0 0', fontSize: 11, color: '#9ca3af' }}>
                  Number of days from sale date before a payment becomes overdue.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button
              type="button" onClick={() => navigate('/trust-levels')}
              style={{ padding: '10px 20px', borderRadius: 9, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit" disabled={isSaving || bufferWarning}
              style={{
                padding: '10px 24px', borderRadius: 9, border: 'none',
                background: (isSaving || bufferWarning) ? '#a5b4fc' : '#4f46e5', color: '#fff',
                fontSize: 13, fontWeight: 700,
                cursor: (isSaving || bufferWarning) ? 'not-allowed' : 'pointer',
                boxShadow: (isSaving || bufferWarning) ? 'none' : '0 2px 8px rgba(79,70,229,0.25)',
              }}
            >
              {isSaving ? '⏳ Saving…' : isEditMode ? 'Save Changes' : 'Create Trust Level'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TrustLevelForm;
