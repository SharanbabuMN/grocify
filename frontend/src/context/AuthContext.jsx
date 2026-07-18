import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/axios';
import { useContext } from 'react';

export const AuthContext = createContext(null);
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  
  const hasPermission = (perm) => {
    return context.user?.role?.name === 'SUPER_ADMIN' ||
      context.user?.role?.name === 'OWNER' ||
      context.user?.permissions?.includes(perm) ||
      false;
  };

  return { ...context, hasPermission };
};

export const AUTH_STATUS = {
  UNKNOWN: 'UNKNOWN',
  AUTHENTICATING: 'AUTHENTICATING',
  AUTHENTICATED: 'AUTHENTICATED',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState(AUTH_STATUS.UNKNOWN);

  const fetchMe = async () => {
    // Prevent fetching if we are already doing it or if we already know the status
    if (authStatus !== AUTH_STATUS.UNKNOWN) {
      console.log(`[AuthContext] Skip fetchMe. Current status: ${authStatus}`);
      return;
    }

    console.log('[AuthContext] Init fetchMe (Status: UNKNOWN -> AUTHENTICATING)');
    setAuthStatus(AUTH_STATUS.AUTHENTICATING);

    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setAuthStatus(AUTH_STATUS.AUTHENTICATED);
      console.log('[AuthContext] State changed to AUTHENTICATED');
    } catch (error) {
      setUser(null);
      setAuthStatus(AUTH_STATUS.UNAUTHENTICATED);
      console.log('[AuthContext] State changed to UNAUTHENTICATED');
    }
  };

  useEffect(() => {
    fetchMe();
  }, [authStatus]); // Empty dependency logic is moved to the state check inside fetchMe

  const login = async (email, password) => {
    console.log('[AuthContext] Login Initiated');
    const res = await api.post('/auth/login', { email, password });
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    setAuthStatus(AUTH_STATUS.AUTHENTICATED);
    console.log('[AuthContext] State changed to AUTHENTICATED');
    return user;
  };

  const logout = async () => {
    console.log('[AuthContext] Logout Initiated');
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('accessToken');
      setUser(null);
      setAuthStatus(AUTH_STATUS.UNAUTHENTICATED);
      console.log('[AuthContext] State changed to UNAUTHENTICATED');
    }
  };

  return (
    <AuthContext.Provider value={{ user, authStatus, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
