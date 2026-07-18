import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext, AUTH_STATUS } from '../context/AuthContext';
import { SystemContext, SYSTEM_STATUS } from '../context/SystemContext';

const PublicRoute = () => {
  const { user, authStatus } = useContext(AuthContext);
  const { systemStatus } = useContext(SystemContext);

  console.log(`[PublicRoute] Render (authStatus: ${authStatus}, systemStatus: ${systemStatus})`);

  if (systemStatus === SYSTEM_STATUS.UNKNOWN || systemStatus === SYSTEM_STATUS.CHECKING) {
    return <div>Loading System...</div>;
  }

  if (systemStatus === SYSTEM_STATUS.UNINITIALIZED) {
    return <Navigate to="/setup" replace />;
  }

  if (authStatus === AUTH_STATUS.UNKNOWN || authStatus === AUTH_STATUS.AUTHENTICATING) {
    return <div>Loading Auth...</div>;
  }

  if (authStatus === AUTH_STATUS.AUTHENTICATED || user) {
    console.log('[PublicRoute] Navigating to /');
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
