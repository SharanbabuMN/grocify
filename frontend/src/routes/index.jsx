import { Routes, Route, Navigate } from 'react-router-dom';
import BasicLayout from '../layouts/BasicLayout.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import NotFound from '../pages/NotFound.jsx';

import LoginPage from '../features/auth/LoginPage.jsx';
import { ForbiddenPage, UnauthorizedPage } from '../features/auth/ErrorPages.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';
import SetupRoute from './SetupRoute.jsx';
import SetupPage from '../features/setup/SetupPage.jsx';

import TrustLevelList from '../features/trust-level/TrustLevelList.jsx';
import TrustLevelForm from '../features/trust-level/TrustLevelForm.jsx';
import TrustLevelDetails from '../features/trust-level/TrustLevelDetails.jsx';

import CustomerList from '../features/customer/CustomerList.jsx';
import CustomerForm from '../features/customer/CustomerForm.jsx';
import CustomerWorkspace from '../features/customer/workspace/CustomerWorkspace.jsx';

import CustomerAccountPage from '../features/ledger/CustomerAccountPage.jsx';

import CreditSaleHistory from '../features/credit-sale/CreditSaleHistory.jsx';
import CreditSaleScreen from '../features/credit-sale/CreditSaleScreen.jsx';
import InvoiceDetails from '../features/credit-sale/InvoiceDetails.jsx';

import PaymentList from '../features/payment/PaymentList.jsx';
import ManualPaymentForm from '../features/payment/ManualPaymentForm.jsx';
import PaymentDetails from '../features/payment/PaymentDetails.jsx';

import CollectionDashboard from '../features/collections/CollectionDashboard.jsx';
import CollectionPolicies from '../features/collections/CollectionPolicies.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';

import ReportsDashboard from '../features/reports/ReportsDashboard.jsx';
import ReportViewer from '../features/reports/ReportViewer.jsx';

import UserList from '../features/user/UserList.jsx';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Initialization Route */}
      <Route element={<SetupRoute />}>
        <Route path="/setup" element={<SetupPage />} />
      </Route>

      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      
      {/* Auth Error Routes */}
      <Route path="/forbidden" element={<ForbiddenPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<BasicLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route index element={<Navigate to="/dashboard" replace />} />
          
          {/* User Module */}
          <Route element={<ProtectedRoute requiredPermission="USER_MANAGE" />}>
            <Route path="/users" element={<UserList />} />
          </Route>

          {/* Trust Level Module */}
          <Route element={<ProtectedRoute requiredPermission="TRUSTLEVEL_VIEW" />}>
            <Route path="/trust-levels" element={<TrustLevelList />} />
            <Route path="/trust-levels/new" element={<TrustLevelForm />} />
            <Route path="/trust-levels/:id" element={<TrustLevelDetails />} />
            <Route path="/trust-levels/:id/edit" element={<TrustLevelForm />} />
          </Route>

          {/* Customer Module */}
          <Route element={<ProtectedRoute requiredPermission="CUSTOMER_VIEW" />}>
            <Route path="/customers" element={<CustomerList />} />
            <Route path="/customers/new" element={<CustomerForm />} />
            <Route path="/customers/:id" element={<CustomerWorkspace />} />
            <Route path="/customers/:id/edit" element={<CustomerForm />} />
            <Route path="/customers/:customerId/account" element={<CustomerAccountPage />} />
          </Route>

          {/* Credit Sales Module */}
          <Route element={<ProtectedRoute requiredPermission="CREDIT_SALE_VIEW" />}>
            <Route path="/credit-sales" element={<CreditSaleHistory />} />
            <Route path="/credit-sales/new" element={<CreditSaleScreen />} />
            <Route path="/credit-sales/:id" element={<InvoiceDetails />} />
          </Route>

          {/* Payment Module */}
          <Route element={<ProtectedRoute requiredPermission="PAYMENT_VIEW" />}>
            <Route path="/payments" element={<PaymentList />} />
            <Route path="/payments/new" element={<ManualPaymentForm />} />
            <Route path="/payments/:id" element={<PaymentDetails />} />
          </Route>

          {/* Collection Module */}
          <Route element={<ProtectedRoute requiredPermission="SEND_REMINDER" />}>
            <Route path="/collections" element={<CollectionDashboard />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission="MANAGE_SETTINGS" />}>
            <Route path="/collections/policies" element={<CollectionPolicies />} />
          </Route>

          {/* Reports Module */}
          <Route element={<ProtectedRoute requiredPermission="REPORT_VIEW" />}>
            <Route path="/reports" element={<ReportsDashboard />} />
            <Route path="/reports/:reportId" element={<ReportViewer />} />
          </Route>
        </Route>
      </Route>
      
      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
