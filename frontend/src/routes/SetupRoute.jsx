import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { SystemContext, SYSTEM_STATUS } from '../context/SystemContext';

const SetupRoute = () => {
  const { systemStatus } = useContext(SystemContext);

  if (systemStatus === SYSTEM_STATUS.UNKNOWN || systemStatus === SYSTEM_STATUS.CHECKING) {
    return <div>Loading...</div>;
  }

  if (systemStatus === SYSTEM_STATUS.INITIALIZED) {
    console.log('[SetupRoute] Navigating to /login (System already initialized)');
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default SetupRoute;
