import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const message = err.response?.data?.detail || 'Login failed. Please check your credentials.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{ background: 'var(--background)', fontFamily: 'var(--font-family)' }}
    >
      {/* Ambient Background Glow */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '-10%',
            width: '50%',
            height: '50%',
            background: 'rgba(128, 131, 255, 0.12)',
            borderRadius: '50%',
            filter: 'blur(120px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-20%',
            right: '-10%',
            width: '40%',
            height: '40%',
            background: 'rgba(0, 92, 66, 0.12)',
            borderRadius: '50%',
            filter: 'blur(100px)',
          }}
        />
      </div>

      {/* Top Nav Bar */}
      <header
        className="w-full fixed top-0 z-50"
        style={{
          background: 'rgba(11, 19, 38, 0.7)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div
          className="flex justify-between items-center w-full mx-auto"
          style={{ maxWidth: 1440, padding: '0 24px', height: 64 }}
        >
          <div className="flex items-center gap-6">
            <a
              href="#"
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: 'var(--on-surface)',
                textDecoration: 'none',
                letterSpacing: '-0.02em',
              }}
            >
              CVALIGN
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--primary)',
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                transition: 'all 300ms ease',
              }}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              style={{
                fontSize: 14,
                fontWeight: 500,
                background: 'var(--primary-container)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                transition: 'opacity 200ms ease',
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-grow flex flex-col items-center justify-center bg-grid relative"
        style={{
          paddingTop: 104,
          paddingBottom: 64,
          paddingLeft: 24,
          paddingRight: 24,
          zIndex: 10,
          minHeight: 'calc(100vh - 100px)',
        }}
      >
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
          style={{ maxWidth: 1000, width: '100%', marginBottom: 40 }}
        >
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2"
            style={{
              background: 'rgba(34, 42, 61, 0.5)',
              border: '1px solid rgba(144, 143, 160, 0.2)',
              borderRadius: 'var(--radius-full)',
              padding: '6px 16px',
              marginBottom: 24,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>
              auto_awesome
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Precision Recruitment Engine
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(32px, 5vw, 64px)',
              fontWeight: 700,
              lineHeight: 1.1,
              color: 'var(--on-surface)',
              marginBottom: 16,
            }}
          >
            Enterprise Identity <br />
            <span className="gradient-text">Role-Based Access</span>
          </h1>

          <p
            style={{
              fontSize: 18,
              lineHeight: 1.6,
              color: 'var(--on-surface-variant)',
              maxWidth: 600,
              margin: '0 auto 40px',
            }}
          >
            Securely authenticate to your dedicated workspace. Our AI-powered evaluation engine
            adapts to your specific operational needs and permission tier.
          </p>
        </motion.section>

        {/* Login Form as Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card"
          style={{
            maxWidth: 440,
            width: '100%',
            padding: '32px',
          }}
        >
          <div className="flex items-center gap-3 mb-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(192, 193, 255, 0.1)',
                border: '1px solid rgba(192, 193, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 24 }}>
                lock
              </span>
            </div>
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)' }}>
                Sign In
              </h3>
              <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
                Enter your credentials to continue
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="input"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input"
                  style={{ paddingRight: 44 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--on-surface-variant)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: 14,
                fontWeight: 600,
                marginTop: 4,
                gap: 8,
              }}
            >
              {loading ? (
                <div
                  style={{
                    width: 20,
                    height: 20,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--on-surface-variant)' }}>
            Don't have an account?{' '}
            <Link
              to="/signup"
              style={{ color: 'var(--primary)', fontWeight: 500, textDecoration: 'none' }}
            >
              Create one
            </Link>
          </p>
        </motion.div>

        {/* Security note */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center"
          style={{ marginTop: 40 }}
        >
          <div
            className="inline-flex items-center gap-2"
            style={{ color: 'rgba(199, 196, 215, 0.7)', fontSize: 12, fontWeight: 600 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock</span>
            Enterprise SSO Available via Okta & Entra ID
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer
        style={{
          width: '100%',
          background: 'var(--surface-container-lowest)',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '40px 24px',
          zIndex: 50,
        }}
      >
        <div
          className="flex flex-col md:flex-row justify-between items-center gap-6"
          style={{ maxWidth: 1440, margin: '0 auto' }}
        >
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--on-surface)' }}>CVALIGN</div>
          <div className="flex flex-wrap justify-center gap-6">
            {['Privacy Policy', 'Terms of Service', 'Security', 'API Documentation'].map((link) => (
              <a
                key={link}
                href="#"
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--on-surface-variant)',
                  textDecoration: 'none',
                  transition: 'color 200ms ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--on-surface-variant)'; }}
              >
                {link}
              </a>
            ))}
          </div>
          <div style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
            © 2024 CVALIGN AI. Precision Recruitment Engine.
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
