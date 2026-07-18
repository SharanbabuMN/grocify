import React, { useState } from 'react';
import { useWorkspaceLedger } from './services/useWorkspace';
import { StatementService } from './services/statement.adapter';

const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const TX_CONFIG = {
  CREDIT:   { bg: '#eef2ff', color: '#4f46e5', label: 'Sale' },
  PAYMENT:  { bg: '#d1fae5', color: '#059669', label: 'Payment' },
  REVERSAL: { bg: '#fce7f3', color: '#9d174d', label: 'Reversal' },
  REFUND:   { bg: '#fef3c7', color: '#92400e', label: 'Refund' },
};

const LedgerTab = ({ customerId, customer, summary, active }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const { data, isLoading, error } = useWorkspaceLedger(customerId, currentPage, itemsPerPage, active);

  const handleExportCSV = () => {
    if (!data?.data) return;
    const headers = ['Date', 'Reference', 'Type', 'Debit (₹)', 'Credit (₹)', 'Running Balance (₹)', 'Created By'];
    const rows = data.data.map(entry => [
      new Date(entry.date).toLocaleString(),
      entry.reference.replace(/"/g, '""'),
      entry.type,
      entry.debit,
      entry.credit,
      entry.runningBalance,
      entry.createdBy,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,'
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Statement_${customer.customerCode}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    if (!data?.data) return;
    StatementService.generateStatement(customer, summary, data.data);
  };

  if (isLoading) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
        ⏳ Loading ledger entries…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        ⚠️ Failed to load ledger entries.
      </div>
    );
  }

  const ledgerItems = data?.data || [];
  const meta = data?.meta || { totalPages: 1 };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Actions bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb',
        padding: '12px 16px',
      }}>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
          {meta.total ?? ledgerItems.length} transaction{(meta.total ?? ledgerItems.length) !== 1 ? 's' : ''}
          {meta.totalPages > 1 && ` · Page ${currentPage} of ${meta.totalPages}`}
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleExportCSV}
            disabled={ledgerItems.length === 0}
            style={{
              padding: '7px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
              background: '#fff', color: '#374151', fontSize: 12, fontWeight: 600,
              cursor: ledgerItems.length === 0 ? 'not-allowed' : 'pointer', opacity: ledgerItems.length === 0 ? 0.5 : 1,
            }}
          >
            ⬇ Export CSV
          </button>
          <button
            onClick={handlePrint}
            disabled={ledgerItems.length === 0}
            style={{
              padding: '7px 14px', borderRadius: 7, border: 'none',
              background: '#4f46e5', color: '#fff', fontSize: 12, fontWeight: 700,
              cursor: ledgerItems.length === 0 ? 'not-allowed' : 'pointer', opacity: ledgerItems.length === 0 ? 0.5 : 1,
            }}
          >
            🖨 Print Statement
          </button>
        </div>
      </div>

      {/* Ledger table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid', gridTemplateColumns: '150px 1fr 90px 100px 100px 120px 100px',
          padding: '10px 20px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6',
        }}>
          {['Date', 'Reference', 'Type', 'Debit', 'Credit', 'Balance', 'By'].map((h, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 700, color: '#9ca3af',
              textTransform: 'uppercase', letterSpacing: '0.05em',
              textAlign: ['Debit', 'Credit', 'Balance'].includes(h) ? 'right' : 'left',
            }}>
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        {ledgerItems.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: 28, margin: '0 0 8px' }}>📒</p>
            <p style={{ fontSize: 14, color: '#6b7280', fontWeight: 600, margin: 0 }}>No ledger entries yet</p>
          </div>
        ) : ledgerItems.map((entry, idx) => {
          const cfg = TX_CONFIG[entry.type] || { bg: '#f3f4f6', color: '#6b7280', label: entry.type };
          return (
            <div
              key={entry.id}
              style={{
                display: 'grid', gridTemplateColumns: '150px 1fr 90px 100px 100px 120px 100px',
                padding: '12px 20px', alignItems: 'center',
                borderBottom: idx < ledgerItems.length - 1 ? '1px solid #f9fafb' : 'none',
                background: entry.type === 'REVERSAL' ? '#fff8fb' : 'transparent',
              }}
            >
              <span style={{ fontSize: 12, color: '#6b7280' }}>{formatDateTime(entry.date)}</span>
              <span style={{ fontSize: 13, color: '#374151', fontWeight: 500, paddingRight: 8 }}>{entry.reference}</span>
              <span>
                <span style={{
                  display: 'inline-block', padding: '2px 8px', borderRadius: 6,
                  fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color,
                }}>
                  {cfg.label}
                </span>
              </span>
              {/* Debit — red */}
              <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: entry.debit > 0 ? '#dc2626' : '#d1d5db', fontVariantNumeric: 'tabular-nums' }}>
                {entry.debit > 0 ? fmt(entry.debit) : '—'}
              </span>
              {/* Credit — green */}
              <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: entry.credit > 0 ? '#059669' : '#d1d5db', fontVariantNumeric: 'tabular-nums' }}>
                {entry.credit > 0 ? fmt(entry.credit) : '—'}
              </span>
              {/* Running balance */}
              <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 800, color: '#111827', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(entry.runningBalance)}
              </span>
              <span style={{ fontSize: 11, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {entry.createdBy}
              </span>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Page {currentPage} of {meta.totalPages}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: currentPage === 1 ? '#f9fafb' : '#fff',
                color: currentPage === 1 ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              ← Prev
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, meta.totalPages))}
              disabled={currentPage === meta.totalPages}
              style={{
                padding: '6px 14px', borderRadius: 7, border: '1px solid #e5e7eb',
                background: currentPage === meta.totalPages ? '#f9fafb' : '#fff',
                color: currentPage === meta.totalPages ? '#d1d5db' : '#374151',
                fontSize: 12, fontWeight: 600, cursor: currentPage === meta.totalPages ? 'not-allowed' : 'pointer',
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

export default LedgerTab;
