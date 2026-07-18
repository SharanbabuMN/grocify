import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext, AUTH_STATUS } from '../context/AuthContext';
import { SystemContext, SYSTEM_STATUS } from '../context/SystemContext';

const ProtectedRoute = ({ requiredPermission }) => {
  const { user, authStatus } = useContext(AuthContext);
  const { systemStatus } = useContext(SystemContext);

  console.log(`[ProtectedRoute] Render (authStatus: ${authStatus}, systemStatus: ${systemStatus})`);

  if (systemStatus === SYSTEM_STATUS.UNKNOWN || systemStatus === SYSTEM_STATUS.CHECKING) {
    return <div>Loading System...</div>;
  }

  if (systemStatus === SYSTEM_STATUS.UNINITIALIZED) {
    return <Navigate to="/setup" replace />;
  }

  if (authStatus === AUTH_STATUS.UNKNOWN || authStatus === AUTH_STATUS.AUTHENTICATING) {
    return <div>Loading Auth...</div>;
  }

  if (authStatus === AUTH_STATUS.UNAUTHENTICATED || !user) {
    console.log('[ProtectedRoute] Navigating to /login');
    return <Navigate to="/login" replace />;
  }

  if (requiredPermission) {
    // If user is super admin, they have access to everything
    if (user.role?.name === 'SUPER_ADMIN') {
      return <Outlet />;
    }
    
    if (!user.permissions?.includes(requiredPermission)) {
      console.log(`[ProtectedRoute] Navigating to /forbidden (Missing: ${requiredPermission})`);
      return <Navigate to="/forbidden" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
