import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { canManageJobs } from '../utils/roles';
import jobsAPI from '../api/jobs';

export default function JobsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, [statusFilter]);

  const loadJobs = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await jobsAPI.list(params);
      setJobs(res.data.jobs || []);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display-lg" style={{ color: 'var(--on-surface)', letterSpacing: '-0.02em', fontSize: 36 }}>
            Job Roles
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: 16, marginTop: 4 }}>
            Manage job descriptions and evaluation criteria
          </p>
        </div>
        {canManageJobs(user?.role) && (
          <Link to="/jobs/new" className="btn btn-primary" style={{ gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            New Evaluation
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <span className="material-symbols-outlined" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--outline)', fontSize: 20 }}>
            search
          </span>
          <input
            type="text"
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
            style={{ paddingLeft: 40 }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input"
          style={{ width: 'auto' }}
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Job Grid */}
      {loading ? (
        <div className="flex items-center justify-center" style={{ padding: '80px 0' }}>
          <div style={{ width: 40, height: 40, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center" style={{ padding: '80px 32px', border: '2px dashed var(--outline-variant)', borderRadius: 'var(--radius-lg)', maxWidth: 480, margin: '0 auto' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 56, color: 'var(--outline)', display: 'block', marginBottom: 16 }}>description</span>
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>No job indexes located</p>
          <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 8, maxWidth: 320, margin: '8px auto 0' }}>
            {search ? 'Try adjusting your search criteria' : 'Begin by indexing a new job role and establishing criteria.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div
                className="glass-panel glass-card-hover cursor-pointer h-full flex flex-col"
                onClick={() => navigate(`/jobs/${job.id}`)}
                style={{ padding: 24, transition: 'all 300ms ease' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(192, 193, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div className="flex items-start justify-between" style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(192, 193, 255, 0.1)',
                      border: '1px solid rgba(192, 193, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 22, fontVariationSettings: "'FILL' 1" }}>work</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="chip chip-surface">{job.department || 'Engineering'}</span>
                    <span className={`chip ${job.status === 'active' ? 'chip-secondary' : job.status === 'draft' ? 'chip-primary' : 'chip-surface'}`}>
                      {job.status}
                    </span>
                  </div>
                </div>

                <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 8, letterSpacing: '-0.01em' }}>
                  {job.title}
                </h3>

                <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: 1.6, flex: 1, marginBottom: 20, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {job.description}
                </p>

                {/* Progress bar */}
                <div style={{ paddingTop: 16, marginTop: 'auto', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div className="flex items-center justify-between" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                    <span style={{ color: 'var(--on-surface-variant)' }}>Evaluated Candidates</span>
                    <span style={{ color: 'var(--on-surface)' }}>{job.evaluated_count || 0} / {job.candidate_count || 0}</span>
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
                  <div className="flex justify-between items-center" style={{ marginTop: 8, fontSize: 10, color: 'var(--outline)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span>INDEXED ON</span>
                    <span>{new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
