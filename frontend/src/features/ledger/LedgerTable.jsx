import React, { useState } from 'react';
import { useLedger } from './services/useAccount';
import { format } from 'date-fns';

const LedgerTable = ({ customerId }) => {
  const [page, setPage] = useState(1);
  const [transactionType, setTransactionType] = useState('');
  
  const { data: result, isLoading } = useLedger(customerId, { page, limit: 10, transactionType });

  const handleExportCSV = () => {
    // This is a placeholder for CSV export logic
    alert('CSV Export feature coming soon');
  };

  const getAmountColor = (type, amount) => {
    // Since balance represents DEBT:
    // CREDIT increases debt (red)
    // PAYMENT decreases debt (green)
    if (['PAYMENT', 'WRITE_OFF'].includes(type)) return 'text-green-600';
    if (['CREDIT', 'PENALTY', 'INTEREST'].includes(type)) return 'text-red-600';
    return amount < 0 ? 'text-green-600' : 'text-red-600'; // For Adjustments
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
        <div className="flex space-x-2">
          <select 
            className="border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm p-2 border"
            value={transactionType}
            onChange={(e) => {
              setTransactionType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Transactions</option>
            <option value="OPENING_BALANCE">Opening Balance</option>
            <option value="CREDIT">Credit Sale</option>
            <option value="PAYMENT">Payment</option>
            <option value="ADJUSTMENT">Adjustment</option>
            <option value="REVERSAL">Reversal</option>
            <option value="PENALTY">Penalty</option>
            <option value="WRITE_OFF">Write-Off</option>
            <option value="INTEREST">Interest</option>
          </select>
        </div>
        <div className="mt-4 sm:mt-0">
          <button onClick={handleExportCSV} className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Balance After</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              <tr><td colSpan="5" className="text-center py-4">Loading ledger...</td></tr>
            ) : result?.data?.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4 text-gray-500">No transactions found.</td></tr>
            ) : (
              result?.data?.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(entry.createdAt), 'PP p')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {entry.transactionType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                    {entry.description || '-'}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium text-right ${getAmountColor(entry.transactionType, entry.amount)}`}>
                    {Number(entry.amount).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                    {Number(entry.balanceAfter).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {result?.meta && (
        <div className="flex items-center justify-between mt-4">
          <button 
            disabled={page === 1} 
            onClick={() => setPage(p => p - 1)}
            className="px-4 py-2 border rounded text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">Page {page} of {result.meta.totalPages}</span>
          <button 
            disabled={page >= result.meta.totalPages || result.meta.totalPages === 0} 
            onClick={() => setPage(p => p + 1)}
            className="px-4 py-2 border rounded text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default LedgerTable;
