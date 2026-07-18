import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/axios';

export const SystemContext = createContext(null);

export const SYSTEM_STATUS = {
  UNKNOWN: 'UNKNOWN',
  CHECKING: 'CHECKING',
  INITIALIZED: 'INITIALIZED',
  UNINITIALIZED: 'UNINITIALIZED',
};

export const SystemProvider = ({ children }) => {
  const [systemStatus, setSystemStatus] = useState(SYSTEM_STATUS.UNKNOWN);

  const checkStatus = async () => {
    if (systemStatus !== SYSTEM_STATUS.UNKNOWN) return;

    setSystemStatus(SYSTEM_STATUS.CHECKING);
    try {
      const res = await api.get('/system/status');
      if (res.data.data.initialized) {
        setSystemStatus(SYSTEM_STATUS.INITIALIZED);
      } else {
        setSystemStatus(SYSTEM_STATUS.UNINITIALIZED);
      }
    } catch (error) {
      console.error('[SystemContext] Failed to check status:', error);
      // Fallback to assuming initialized to let auth handle failures, 
      // or uninitialized? Let's assume uninitialized so they see setup if DB is empty,
      // but if server is down, maybe show a hard error. 
      // For MVP, we'll just set initialized to prevent accidental setups.
      setSystemStatus(SYSTEM_STATUS.INITIALIZED);
    }
  };

  useEffect(() => {
    checkStatus();
  }, [systemStatus]);

  if (systemStatus === SYSTEM_STATUS.UNKNOWN || systemStatus === SYSTEM_STATUS.CHECKING) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <SystemContext.Provider value={{ systemStatus, checkStatus }}>
      {children}
    </SystemContext.Provider>
  );
};
