import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAccount } from './services/useAccount';
import LedgerTable from './LedgerTable';

const CustomerAccountPage = () => {
  const { customerId } = useParams();
  const { data: account, isLoading, error } = useAccount(customerId);

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading Account Details...</div>;
  if (error || !account) return <div className="p-8 text-center text-red-500">Error loading account or no account found.</div>;

  const { metrics } = account;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: account.currency || 'INR',
    }).format(value);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Customer Financial Account
          </h2>
          <p className="mt-1 text-sm text-gray-500">Overview of outstanding balance and ledger history.</p>
        </div>
        <div>
          <Link
            to={`/customers/${customerId}`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Back to Profile
          </Link>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Outstanding Balance */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Outstanding Balance</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">{formatCurrency(metrics.currentBalance)}</dd>
          </div>
        </div>
        
        {/* Available Credit */}
        <div className="bg-white overflow-hidden shadow rounded-lg border-t-4 border-green-500">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Available Credit</dt>
            <dd className="mt-1 text-3xl font-semibold text-green-600">{formatCurrency(metrics.availableCredit)}</dd>
          </div>
        </div>

        {/* Credit Limit */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Credit Limit</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">{formatCurrency(metrics.creditLimit)}</dd>
          </div>
        </div>

        {/* Buffer Amount */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Buffer</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">{formatCurrency(metrics.buffer)}</dd>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h3 className="text-xl font-medium leading-6 text-gray-900 mb-4">Ledger History</h3>
        <LedgerTable customerId={customerId} />
      </div>
    </div>
  );
};

export default CustomerAccountPage;
