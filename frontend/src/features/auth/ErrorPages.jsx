import React from 'react';
import { Link } from 'react-router-dom';

export const ForbiddenPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 items-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">403</h1>
      <h2 className="text-2xl font-semibold text-gray-700 mb-6">Access Forbidden</h2>
      <p className="text-gray-500 mb-8">You don't have permission to access this page.</p>
      <Link to="/" className="text-blue-600 hover:text-blue-800 underline">
        Return to Dashboard
      </Link>
    </div>
  );
};

export const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 items-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">401</h1>
      <h2 className="text-2xl font-semibold text-gray-700 mb-6">Unauthorized</h2>
      <p className="text-gray-500 mb-8">Please login to access this page.</p>
      <Link to="/login" className="text-blue-600 hover:text-blue-800 underline">
        Go to Login
      </Link>
    </div>
  );
};
