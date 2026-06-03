import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const roleCards = [
  {
    value: 'recruiter',
    label: 'Recruiter',
    icon: 'group',
    color: 'var(--primary)',
    bgHover: 'rgba(192, 193, 255, 0.1)',
    borderHover: 'rgba(192, 193, 255, 0.3)',
    description: 'Access candidate screening, match analytics, and AI evaluation reports.',
  },
  {
    value: 'hiring_manager',
    label: 'Hiring Manager',
    icon: 'how_to_reg',
    color: 'var(--secondary)',
    bgHover: 'rgba(139, 214, 180, 0.1)',
    borderHover: 'rgba(139, 214, 180, 0.3)',
    description: 'Review shortlisted candidates, interview guides, and approval workflows.',
  },
  {
    value: 'admin',
    label: 'Administrator',
    icon: 'settings_system_daydream',
    color: 'var(--tertiary)',
    bgHover: 'rgba(229, 186, 211, 0.1)',
    borderHover: 'rgba(229, 186, 211, 0.3)',
    description: 'Manage system configurations, integrations, and team permissions.',
  },
];

export default function SignupPage() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'recruiter',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await signup({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const message = err.response?.data?.detail || 'Registration failed. Please try again.';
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
          <a href="#" style={{ fontSize: 28, fontWeight: 700, color: 'var(--on-surface)', textDecoration: 'none', letterSpacing: '-0.02em' }}>
            CVALIGN
          </a>
          <div className="flex items-center gap-3">
            <Link to="/login" style={{ fontSize: 14, fontWeight: 500, color: 'var(--primary)', padding: '8px 16px', borderRadius: 'var(--radius-md)', textDecoration: 'none' }}>
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-grow flex flex-col items-center justify-center bg-grid relative"
        style={{ paddingTop: 104, paddingBottom: 64, paddingLeft: 24, paddingRight: 24, zIndex: 10 }}
      >
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
          style={{ maxWidth: 700, width: '100%', marginBottom: 32 }}
        >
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
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>auto_awesome</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Create Your Account
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, lineHeight: 1.1, color: 'var(--on-surface)', marginBottom: 12 }}>
            Join <span className="gradient-text">CVALIGN AI</span>
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--on-surface-variant)', maxWidth: 500, margin: '0 auto' }}>
            Select your role and create your enterprise workspace access credentials.
          </p>
        </motion.section>

        {/* Signup Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card"
          style={{ maxWidth: 560, width: '100%', padding: 32 }}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Name */}
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                Full Name
              </label>
              <input
                id="signup-name"
                name="full_name"
                type="text"
                value={form.full_name}
                onChange={handleChange}
                placeholder="John Doe"
                className="input"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                Email Address
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
                className="input"
                required
              />
            </div>

            {/* Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="input"
                    style={{ paddingRight: 40 }}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--on-surface-variant)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input"
                  required
                />
              </div>
            </div>

            {/* Role Selection as Visual Cards */}
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 12 }}>
                Select Your Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {roleCards.map((role) => {
                  const isSelected = form.role === role.value;
                  return (
                    <div
                      key={role.value}
                      onClick={() => setForm({ ...form, role: role.value })}
                      style={{
                        padding: 16,
                        borderRadius: 'var(--radius-lg)',
                        border: `1px solid ${isSelected ? role.borderHover : 'rgba(255,255,255,0.1)'}`,
                        background: isSelected ? role.bgHover : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 200ms ease',
                        textAlign: 'center',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = role.borderHover;
                          e.currentTarget.style.background = role.bgHover;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 'var(--radius-md)',
                          background: `${role.bgHover}`,
                          border: `1px solid ${role.borderHover}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 8px',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ color: role.color, fontSize: 20 }}>
                          {role.icon}
                        </span>
                      </div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: isSelected ? role.color : 'var(--on-surface)', marginBottom: 4 }}>
                        {role.label}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', lineHeight: 1.4 }}>
                        {role.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              id="signup-submit"
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: 14, fontWeight: 600, marginTop: 4, gap: 8 }}
            >
              {loading ? (
                <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>person_add</span>
                  Create Account
                </>
              )}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--on-surface-variant)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>
        </motion.div>
      </main>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
