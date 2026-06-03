import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ROLE_LABELS } from '../../utils/roles';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-6"
      style={{
        height: 64,
        background: 'rgba(11, 19, 38, 0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
      }}
    >
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>
          Welcome back,{' '}
          <span className="gradient-text">{user?.full_name?.split(' ')[0]}</span>
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <button
          style={{
            position: 'relative',
            padding: 8,
            borderRadius: 'var(--radius-md)',
            color: 'var(--on-surface-variant)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 200ms ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>notifications</span>
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--secondary)',
            }}
          />
        </button>

        {/* User badge */}
        <div className="flex items-center gap-3">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary-container), var(--primary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div className="hidden sm:block">
            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--on-surface)', lineHeight: 1.3 }}>
              {user?.full_name}
            </p>
            <span
              style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: 10,
                fontWeight: 600,
                background: 'rgba(192, 193, 255, 0.15)',
                color: 'var(--primary)',
                border: '1px solid rgba(192, 193, 255, 0.2)',
              }}
            >
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
