import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { ROLES, ROLE_LABELS } from '../../utils/roles';

const navItems = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    roles: [ROLES.ADMIN, ROLES.HIRING_MANAGER, ROLES.RECRUITER],
  },
  {
    path: '/jobs',
    label: 'Job Roles',
    icon: 'description',
    roles: [ROLES.ADMIN, ROLES.HIRING_MANAGER, ROLES.RECRUITER],
  },
  {
    path: '/candidates',
    label: 'Candidates',
    icon: 'group',
    roles: [ROLES.ADMIN, ROLES.HIRING_MANAGER, ROLES.RECRUITER],
  },
  {
    path: '/admin',
    label: 'Settings',
    icon: 'settings',
    roles: [ROLES.ADMIN],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      className="fixed left-0 top-0 h-screen z-40 flex flex-col"
      style={{
        width: 256,
        background: 'var(--surface-container)',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(40px)',
      }}
    >
      {/* Brand */}
      <div style={{ padding: '24px 24px 0' }}>
        <div className="flex items-center gap-3 mb-2">
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-full)',
              background: 'var(--primary-container)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 16,
              overflow: 'hidden',
            }}
          >
            {user?.full_name?.charAt(0)?.toUpperCase() || 'C'}
          </div>
          <div>
            <h1
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: 'var(--primary)',
                lineHeight: 1.2,
              }}
            >
              CVALIGN AI
            </h1>
            <p
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--on-surface-variant)',
                lineHeight: 1.4,
              }}
            >
              {ROLE_LABELS[user?.role] || 'Enterprise Recruiter'}
            </p>
          </div>
        </div>
      </div>

      {/* New Evaluation CTA */}
      <div style={{ padding: '16px 16px 8px' }}>
        <button
          onClick={() => navigate('/jobs/new')}
          className="btn btn-primary"
          style={{
            width: '100%',
            padding: '12px 16px',
            fontSize: 14,
            fontWeight: 500,
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          New Evaluation
        </button>
      </div>

      {/* Navigation */}
      <div style={{ flex: 1, overflowY: 'auto', marginTop: 16, padding: '0 8px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  borderRadius: isActive ? '0 var(--radius-md) var(--radius-md) 0' : 'var(--radius-md)',
                  background: isActive ? 'rgba(192, 193, 255, 0.1)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--on-surface-variant)',
                  borderRight: isActive ? '4px solid var(--primary)' : '4px solid transparent',
                  textDecoration: 'none',
                  transition: 'all 200ms ease',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 14,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{
                    fontSize: 20,
                    fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                  }}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Footer Links */}
      <div
        style={{
          padding: '16px 8px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <a
          href="#"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px',
            color: 'var(--on-surface-variant)',
            textDecoration: 'none',
            fontSize: 13,
            fontWeight: 500,
            borderRadius: 'var(--radius-md)',
            transition: 'all 200ms ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>help</span>
          Help Center
        </a>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px',
            color: 'var(--on-surface-variant)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 500,
            borderRadius: 'var(--radius-md)',
            transition: 'all 200ms ease',
            width: '100%',
            fontFamily: 'var(--font-family)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>logout</span>
          Logout
        </button>
      </div>
    </nav>
  );
}
