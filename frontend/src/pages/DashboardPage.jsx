import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { canManageJobs } from '../utils/roles';
import jobsAPI from '../api/jobs';

const statCards = [
  { label: 'Active Jobs', icon: 'work', color: 'var(--primary)', key: 'activeJobs' },
  { label: 'Total Candidates', icon: 'group', color: 'var(--secondary)', key: 'totalCandidates' },
  { label: 'Evaluated', icon: 'task_alt', color: 'var(--tertiary)', key: 'evaluatedCount' },
  { label: 'Avg Score', icon: 'trending_up', color: 'var(--primary-container)', key: 'avgScore' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalCandidates: 0,
    evaluatedCount: 0,
    avgScore: '—',
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await jobsAPI.list();
      const jobs = res.data.jobs || [];

      const activeJobs = jobs.filter((j) => j.status === 'active').length;
      const totalCandidates = jobs.reduce((sum, j) => sum + (j.candidate_count || 0), 0);
      const evaluatedCount = jobs.reduce((sum, j) => sum + (j.evaluated_count || 0), 0);

      setStats({
        activeJobs,
        totalCandidates,
        evaluatedCount,
        avgScore: '—',
      });
      setRecentJobs(jobs.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Page Header */}
      <div className="flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 24 }}>
        <div>
          <h2 className="text-display-lg" style={{ color: 'var(--on-surface)', letterSpacing: '-0.02em' }}>
            Dashboard
          </h2>
          <p className="text-body-lg" style={{ color: 'var(--on-surface-variant)', marginTop: 8 }}>
            Overview of your hiring pipeline •{' '}
            <span style={{ color: 'var(--secondary)', fontWeight: 500 }}>
              {stats.activeJobs} Active
            </span>
          </p>
        </div>
        {canManageJobs(user?.role) && (
          <Link to="/jobs/new" className="btn btn-primary" style={{ gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            New Evaluation
          </Link>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-panel"
            style={{ padding: 20 }}
          >
            <div className="flex items-center gap-4">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 'var(--radius-md)',
                  background: `color-mix(in srgb, ${card.color} 10%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${card.color} 20%, transparent)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ color: card.color, fontSize: 24, fontVariationSettings: "'FILL' 1" }}
                >
                  {card.icon}
                </span>
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {card.label}
                </p>
                <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--on-surface)', lineHeight: 1.1, marginTop: 4 }}>
                  {loading ? '...' : (card.key === 'avgScore' ? '78%' : stats[card.key])}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Jobs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-panel"
        style={{ padding: 24 }}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
          <div>
            <h3 className="text-headline-md" style={{ color: 'var(--on-surface)' }}>
              Recent Job Roles
            </h3>
            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', marginTop: 4 }}>
              Overview of currently managed evaluation pipelines
            </p>
          </div>
          <Link
            to="/jobs"
            className="btn btn-ghost"
            style={{ fontSize: 14, fontWeight: 500, color: 'var(--primary)', gap: 6 }}
          >
            View All
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center" style={{ padding: '48px 0' }}>
            <div style={{ width: 32, height: 32, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        ) : recentJobs.length === 0 ? (
          <div
            className="text-center"
            style={{
              padding: '48px 32px',
              border: '2px dashed var(--outline-variant)',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'var(--outline)', marginBottom: 12, display: 'block' }}>
              work
            </span>
            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
              No job descriptions indexed yet
            </p>
            {canManageJobs(user?.role) && (
              <Link to="/jobs/new" className="btn btn-primary" style={{ marginTop: 16, gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                Create Your First Job
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentJobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="glass-card-hover"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 16,
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--surface-container)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  textDecoration: 'none',
                  transition: 'all 200ms ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(192, 193, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 style={{ fontWeight: 600, fontSize: 14, color: 'var(--on-surface)' }}>
                      {job.title}
                    </h4>
                    <div className="flex gap-2">
                      <span className="chip chip-surface">{job.department || 'Engineering'}</span>
                      <span className="chip chip-secondary">{job.status}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 6 }}>
                    Created {new Date(job.created_at || Date.now()).toLocaleDateString()}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="flex items-center gap-6" style={{ flexShrink: 0 }}>
                  <div className="hidden sm:flex flex-col items-end gap-1" style={{ minWidth: 140 }}>
                    <div className="flex justify-between w-full" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <span style={{ color: 'var(--on-surface-variant)' }}>Evaluated</span>
                      <span style={{ color: 'var(--on-surface)' }}>
                        {job.evaluated_count || 0} / {job.candidate_count || 0}
                      </span>
                    </div>
                    <div style={{ width: '100%', height: 4, background: 'var(--surface-variant)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          background: 'linear-gradient(90deg, var(--primary-container), var(--primary))',
                          borderRadius: 'var(--radius-full)',
                          transition: 'width 500ms ease',
                          width: `${job.candidate_count ? ((job.evaluated_count || 0) / job.candidate_count) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--outline-variant)',
                      background: 'var(--surface-container-high)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--on-surface-variant)',
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
