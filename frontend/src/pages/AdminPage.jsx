import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import client from '../api/client';
import { ROLE_LABELS } from '../utils/roles';
import { formatDate } from '../utils/formatters';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await client.get('/users');
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (userId, newRole) => {
    try {
      await client.patch(`/users/${userId}`, { role: newRole });
      toast.success('Role updated');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    }
  };

  const toggleActive = async (userId, currentActive) => {
    try {
      await client.patch(`/users/${userId}`, { is_active: !currentActive });
      toast.success(currentActive ? 'User deactivated' : 'User activated');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed');
    }
  };

  const deleteUser = async (userId, email) => {
    if (!confirm(`Delete user ${email}? This cannot be undone.`)) return;
    try {
      await client.delete(`/users/${userId}`);
      toast.success('User deleted');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Delete failed');
    }
  };

  const totalUsers = users.length;
  const roleDistribution = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  const roleIcons = {
    admin: 'admin_panel_settings',
    hiring_manager: 'how_to_reg',
    recruiter: 'group',
  };

  const roleColors = {
    admin: 'var(--tertiary)',
    hiring_manager: 'var(--secondary)',
    recruiter: 'var(--primary)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 className="text-display-lg" style={{ color: 'var(--on-surface)', letterSpacing: '-0.02em', fontSize: 36 }}>
          User Management
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: 16, marginTop: 4 }}>
          Manage users, roles, and access permissions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel"
          style={{ padding: 20 }}
        >
          <div className="flex items-center gap-3">
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius-md)',
              background: 'rgba(192, 193, 255, 0.1)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 22 }}>group</span>
            </div>
            <div>
              <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--on-surface)', lineHeight: 1.1 }}>{totalUsers}</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)' }}>Total Users</p>
            </div>
          </div>
        </motion.div>

        {Object.entries(roleDistribution).map(([role, count], i) => (
          <motion.div
            key={role}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (i + 1) * 0.1 }}
            className="glass-panel"
            style={{ padding: 20 }}
          >
            <div className="flex items-center gap-3">
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)',
                background: `color-mix(in srgb, ${roleColors[role] || 'var(--primary)'} 15%, transparent)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span className="material-symbols-outlined" style={{ color: roleColors[role] || 'var(--primary)', fontSize: 22 }}>
                  {roleIcons[role] || 'person'}
                </span>
              </div>
              <div>
                <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--on-surface)', lineHeight: 1.1 }}>{count}</p>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)' }}>{ROLE_LABELS[role] || role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Users Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div className="flex items-center justify-center" style={{ padding: '80px 0' }}>
            <div style={{ width: 32, height: 32, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    style={{ borderBottom: '1px solid var(--glass-border)' }}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div className="flex items-center gap-3">
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--primary-container), var(--primary))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontSize: 13, fontWeight: 700,
                        }}>
                          {u.full_name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, fontSize: 14, color: 'var(--on-surface)' }}>{u.full_name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--on-surface-variant)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={u.role}
                        onChange={(e) => updateRole(u.id, e.target.value)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 12,
                          fontWeight: 500,
                          border: '1px solid var(--outline-variant)',
                          background: 'transparent',
                          color: 'var(--on-surface)',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-family)',
                        }}
                      >
                        <option value="admin">Admin</option>
                        <option value="hiring_manager">Hiring Manager</option>
                        <option value="recruiter">Recruiter</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => toggleActive(u.id, u.is_active)}
                        className={`chip ${u.is_active ? 'chip-secondary' : 'chip-tertiary'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                      >
                        {u.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--outline)' }}>
                      {formatDate(u.created_at)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => deleteUser(u.id, u.email)}
                        className="btn btn-ghost"
                        style={{ padding: 6, color: 'var(--error)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 180, 171, 0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
