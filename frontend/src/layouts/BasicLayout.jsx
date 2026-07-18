import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', icon: '◈', label: 'Dashboard', permission: null },
    ],
  },
  {
    label: 'Customers',
    items: [
      { to: '/customers', icon: '👥', label: 'Customers', permission: 'CUSTOMER_VIEW' },
      { to: '/trust-levels', icon: '🏅', label: 'Trust Levels', permission: 'TRUSTLEVEL_VIEW' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/credit-sales', icon: '🧾', label: 'Credit Sales', permission: 'CREDIT_SALE_VIEW' },
      { to: '/payments', icon: '💳', label: 'Payments', permission: 'PAYMENT_VIEW' },
    ],
  },
  {
    label: 'Collections',
    items: [
      { to: '/collections', icon: '🔔', label: 'Collections', permission: 'SEND_REMINDER' },
      { to: '/collections/policies', icon: '⚙️', label: 'Policies', permission: 'MANAGE_SETTINGS' },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { to: '/reports', icon: '📊', label: 'Reports', permission: 'REPORT_VIEW' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/users', icon: '🔑', label: 'Users', permission: 'USER_MANAGE' },
    ],
  },
];

const BasicLayout = () => {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', fontFamily: "'Inter', system-ui, sans-serif", overflow: 'hidden' }}>

      {/* ── Sidebar ────────────────────────────────────────────────── */}
      <aside style={{
        width: collapsed ? 60 : 232,
        flexShrink: 0,
        background: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s ease',
        overflow: 'hidden',
        borderRight: '1px solid #1e293b',
      }}>
        {/* Logo */}
        <div style={{
          height: 56, display: 'flex', alignItems: 'center',
          padding: collapsed ? '0 16px' : '0 20px',
          borderBottom: '1px solid #1e293b',
          gap: 10, flexShrink: 0,
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, color: '#fff', fontWeight: 800, flexShrink: 0,
          }}>D</div>
          {!collapsed && (
            <span style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', whiteSpace: 'nowrap' }}>
              Debt Manager
            </span>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px 8px' }}>
          {NAV_GROUPS.map(group => {
            const visibleItems = group.items.filter(item =>
              item.permission === null || hasPermission(item.permission)
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label} style={{ marginBottom: 20 }}>
                {!collapsed && (
                  <p style={{
                    fontSize: 10, fontWeight: 700, color: '#475569',
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    padding: '0 8px', marginBottom: 4,
                  }}>
                    {group.label}
                  </p>
                )}
                {visibleItems.map(item => {
                  const isActive = location.pathname === item.to ||
                    (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      style={{
                        display: 'flex', alignItems: 'center',
                        gap: 10, padding: collapsed ? '8px 0' : '8px 10px',
                        borderRadius: 8, marginBottom: 2,
                        textDecoration: 'none',
                        background: isActive ? 'rgba(99,102,241,0.18)' : 'transparent',
                        color: isActive ? '#a5b4fc' : '#94a3b8',
                        fontWeight: isActive ? 600 : 500,
                        fontSize: 13,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        transition: 'all 0.15s',
                        borderLeft: isActive ? '3px solid #6366f1' : '3px solid transparent',
                      }}
                    >
                      <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                      {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 8, padding: '12px 16px',
            background: 'none', border: 'none', borderTop: '1px solid #1e293b',
            color: '#475569', fontSize: 12, cursor: 'pointer', width: '100%',
          }}
        >
          <span style={{ fontSize: 16 }}>{collapsed ? '→' : '←'}</span>
          {!collapsed && <span>Collapse</span>}
        </button>
      </aside>

      {/* ── Right Column ────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Top Bar */}
        <header style={{
          height: 56, flexShrink: 0,
          background: '#fff', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', gap: 16,
        }}>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            Welcome back,{' '}
            <span style={{ fontWeight: 700, color: '#111827' }}>{user?.name || 'Administrator'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Role badge */}
            <span style={{
              fontSize: 11, fontWeight: 700, padding: '3px 10px',
              borderRadius: 20, background: '#eff6ff', color: '#2563eb',
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              {user?.role?.name}
            </span>
            {/* Avatar */}
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: '#fff',
            }}>
              {initials}
            </div>
            <button
              onClick={handleLogout}
              style={{
                fontSize: 13, fontWeight: 600, padding: '6px 14px',
                borderRadius: 8, border: '1px solid #fca5a5',
                background: '#fff5f5', color: '#dc2626', cursor: 'pointer',
              }}
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, overflowY: 'auto', background: '#f8fafc' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default BasicLayout;
