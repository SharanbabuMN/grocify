import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../utils/axios';

const QuickActions = ({ data, refetch }) => {
  const { customer } = data;
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleStatusToggle = async () => {
    const newStatus = customer.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    if (!confirm(`Are you sure you want to change this customer's status to ${newStatus}?`)) return;

    setLoading(true);
    try {
      await api.patch(`/customers/${customer.id}/status`, { status: newStatus });
      alert(`Customer status updated to ${newStatus}.`);
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePayPalLink = async () => {
    const amountStr = prompt("Enter link amount:", "100.00");
    if (!amountStr) return;
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) return alert("Invalid amount");

    setLoading(true);
    try {
      const res = await api.post(`/payments/${customer.id}/paypal-link`, { amount });
      if (res.data.success) {
        prompt("PayPal Link generated! Copy it below:", res.data.data.paymentUrl);
      } else {
        alert(res.data.message || "Failed to generate link");
      }
    } catch (err) {
      alert("Error generating link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
      <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Quick Financial Actions</h3>
      <div className="flex flex-col gap-2.5">
        {hasPermission('CREDIT_SALE_CREATE') && (
          <button
            onClick={() => navigate(`/credit-sales/new?customerId=${customer.id}`)}
            className="w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 transition cursor-pointer"
          >
            New Credit Sale
          </button>
        )}
        {hasPermission('PAYMENT_CREATE') && (
          <button
            onClick={() => navigate(`/payments/new?customerId=${customer.id}`)}
            className="w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 transition cursor-pointer"
          >
            Receive Payment
          </button>
        )}
        {hasPermission('PAYMENT_CREATE') && (
          <button
            onClick={handleGeneratePayPalLink}
            className="w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 transition cursor-pointer"
          >
            Generate Payment Link
          </button>
        )}
        {hasPermission('CUSTOMER_UPDATE') && (
          <button
            onClick={() => navigate(`/customers/${customer.id}/edit`)}
            className="w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 transition cursor-pointer"
          >
            Edit Customer Details
          </button>
        )}
        {hasPermission('CUSTOMER_DELETE') && (
          <button
            onClick={handleStatusToggle}
            disabled={loading}
            className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg border transition cursor-pointer ${
              customer.status === 'ACTIVE' 
                ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200' 
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
            }`}
          >
            {customer.status === 'ACTIVE' ? 'Deactivate Customer' : 'Activate Customer'}
          </button>
        )}
      </div>
    </div>
  );
};

export default QuickActions;
