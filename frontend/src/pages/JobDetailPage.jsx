import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../context/AuthContext';
import { canUploadCVs, canExport } from '../utils/roles';
import jobsAPI from '../api/jobs';
import candidatesAPI from '../api/candidates';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('uploaded_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateDetail, setCandidateDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadJobAndCandidates();
  }, [id]);

  const loadJobAndCandidates = async () => {
    try {
      const [jobRes, candRes] = await Promise.all([
        jobsAPI.get(id),
        candidatesAPI.list(id, { sort_by: sortBy, sort_order: sortOrder }),
      ]);
      setJob(jobRes.data);
      setCandidates(candRes.data.candidates || []);
    } catch (err) {
      toast.error('Failed to load job details');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!canUploadCVs(user?.role)) return;
    setUploading(true);
    try {
      const res = await candidatesAPI.upload(id, acceptedFiles);
      toast.success(res.data.message);
      loadJobAndCandidates();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [id, user]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10 * 1024 * 1024,
  });

  const handleEvaluateAll = async () => {
    setEvaluating(true);
    try {
      const res = await candidatesAPI.evaluateAll(id);
      toast.success(res.data.message);
      loadJobAndCandidates();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await candidatesAPI.export(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `job_${id}_candidates.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV exported!');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  const openCandidateDetail = async (candidate) => {
    setSelectedCandidate(candidate);
    setDetailLoading(true);
    try {
      const res = await candidatesAPI.get(id, candidate.id);
      setCandidateDetail(res.data);
    } catch (err) {
      toast.error('Failed to load candidate details');
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = candidates.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'name') {
      return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    }
    const aVal = a[sortBy] ?? -1;
    const bVal = b[sortBy] ?? -1;
    return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const getMatchColor = (score) => {
    if (score >= 75) return 'var(--secondary)';
    if (score >= 50) return 'var(--warning)';
    return 'var(--error)';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ padding: '80px 0' }}>
        <div style={{ width: 40, height: 40, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/jobs')}
          className="btn btn-ghost"
          style={{ marginBottom: 8, gap: 6 }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back to Jobs
        </button>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-display-lg" style={{ color: 'var(--on-surface)', letterSpacing: '-0.02em' }}>
              {job?.title}
            </h1>
            <p style={{ fontSize: 16, color: 'var(--on-surface-variant)', marginTop: 4 }}>
              {job?.department || 'No department'} •{' '}
              <span style={{ color: job?.status === 'active' ? 'var(--secondary)' : 'var(--on-surface-variant)', fontWeight: 500 }}>
                {job?.status}
              </span>
              {' '}• {candidates.length} Applicants
            </p>
          </div>
          <div className="flex gap-3">
            {canUploadCVs(user?.role) && (
              <button onClick={handleEvaluateAll} disabled={evaluating} className="btn btn-primary" style={{ gap: 8 }}>
                {evaluating ? (
                  <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>play_arrow</span>
                )}
                {evaluating ? 'Evaluating...' : 'Evaluate All'}
              </button>
            )}
            {canExport(user?.role) && (
              <button onClick={handleExport} className="btn btn-secondary" style={{ gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
                Export CSV
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Upload Zone */}
      {canUploadCVs(user?.role) && (
        <div
          {...getRootProps()}
          className={`drop-zone ${isDragActive ? 'dragover' : ''}`}
          style={{
            padding: '40px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            cursor: 'pointer',
            background: isDragActive ? 'rgba(192, 193, 255, 0.05)' : 'rgba(23, 31, 51, 0.5)',
            minHeight: 180,
            position: 'relative',
          }}
        >
          {/* Dot pattern overlay */}
          <div className="absolute inset-0 drop-zone-pattern pointer-events-none" />

          <input {...getInputProps()} />
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'var(--surface-container-highest)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              position: 'relative',
              zIndex: 1,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--primary)' }}>
              cloud_upload
            </span>
          </div>

          {uploading ? (
            <div className="flex items-center justify-center gap-2" style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ width: 20, height: 20, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>Uploading & analyzing...</p>
            </div>
          ) : (
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h4 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>
                {isDragActive ? 'Drop files here' : 'Drag & Drop CVs here'}
              </h4>
              <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                or click to browse from your computer
              </p>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--outline)' }}>
                Supported formats: PDF, DOCX (Max 10MB each)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative' }}>
        <span className="material-symbols-outlined" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--outline)', fontSize: 20 }}>
          search
        </span>
        <input
          type="text"
          placeholder="Search skills, names, or keywords..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input"
          style={{ paddingLeft: 40, background: 'var(--surface-container-high)', border: '1px solid var(--outline-variant)' }}
        />
      </div>

      {/* Candidates List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sorted.length === 0 ? (
          <div
            className="text-center"
            style={{ padding: '64px 24px', border: '2px dashed var(--outline-variant)', borderRadius: 'var(--radius-lg)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'var(--outline)', marginBottom: 12, display: 'block' }}>group</span>
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>No Candidates Indexed</p>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 4 }}>Upload CVs to index and evaluate candidates.</p>
          </div>
        ) : (
          sorted.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => openCandidateDetail(c)}
              className="glass-panel"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                cursor: 'pointer',
                transition: 'all 200ms ease',
                borderTop: c.is_evaluated && c.overall_score >= 75 ? '3px solid var(--secondary)' : c.is_evaluated ? '3px solid var(--outline)' : 'none',
                gap: 16,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border-hover)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Candidate Info */}
              <div className="flex items-center gap-4" style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-container-highest)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--outline-variant)' }}>person</span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <h3 className="text-headline-md" style={{ fontSize: 18, color: 'var(--on-surface)' }}>{c.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 2 }}>
                    {c.file_name} • Indexed {new Date(c.uploaded_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Score */}
              {c.is_evaluated ? (
                <div className="flex items-center gap-6" style={{ flexShrink: 0 }}>
                  {/* Skill progress bars */}
                  <div className="hidden lg:grid grid-cols-3 gap-3" style={{ minWidth: 240 }}>
                    {[
                      { label: 'Skills', score: c.skills_score },
                      { label: 'Experience', score: c.experience_score },
                      { label: 'Traits', score: c.traits_score },
                    ].map((s) => (
                      <div key={s.label} style={{ background: 'var(--surface-container)', padding: 8, borderRadius: 'var(--radius-md)' }}>
                        <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--on-surface-variant)', marginBottom: 4 }}>{s.label}</p>
                        <div style={{ width: '100%', height: 6, background: 'var(--surface-variant)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            borderRadius: 'var(--radius-full)',
                            background: (s.score || 0) >= 75 ? 'var(--secondary)' : 'var(--primary)',
                            width: `${s.score || 0}%`,
                          }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Match badge */}
                  <div className="flex items-center gap-2" style={{
                    background: `color-mix(in srgb, ${getMatchColor(c.overall_score)} 20%, transparent)`,
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                  }}>
                    {c.overall_score >= 75 && (
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)' }}>verified</span>
                    )}
                    <span style={{ fontSize: 14, fontWeight: 700, color: getMatchColor(c.overall_score) }}>
                      {Math.round(c.overall_score)}% Match
                    </span>
                  </div>
                </div>
              ) : (
                <span className="chip chip-surface">Evaluation Pending</span>
              )}

              {/* Action icon */}
              <div style={{
                width: 32, height: 32, borderRadius: 'var(--radius-md)',
                border: '1px solid var(--outline-variant)', background: 'var(--surface-container-high)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--on-surface-variant)', flexShrink: 0,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* ─── Candidate Detail Modal (Stitch: Candidate Analysis — Explainable Report) ─── */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5, 7, 10, 0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => { setSelectedCandidate(null); setCandidateDetail(null); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-modal w-full flex flex-col overflow-hidden"
            style={{ maxWidth: '80rem', maxHeight: '92vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between" style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { setSelectedCandidate(null); setCandidateDetail(null); }}
                  style={{
                    padding: 8, borderRadius: '50%', color: 'var(--on-surface-variant)',
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    transition: 'all 200ms ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <div>
                  <h2 className="text-headline-md" style={{ color: 'var(--on-surface)' }}>{selectedCandidate.name}</h2>
                  <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>{selectedCandidate.file_name}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button className="btn btn-secondary" style={{ fontSize: 14 }}>
                  Reject
                </button>
                <button className="btn-outline-secondary btn" style={{ fontSize: 14, boxShadow: '0 0 15px rgba(139, 214, 180, 0.2)' }}>
                  Shortlist Candidate
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {detailLoading ? (
                <div className="flex items-center justify-center" style={{ padding: '80px 0' }}>
                  <div style={{ width: 32, height: 32, border: '2px solid rgba(192, 193, 255, 0.3)', borderTop: '2px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                </div>
              ) : candidateDetail ? (
                <div className="flex flex-col lg:flex-row gap-6" style={{ overflow: 'hidden' }}>
                  {/* Left Pane: CV Summary */}
                  <section className="flex-1 glass-panel flex flex-col overflow-hidden accent-border-high" style={{ position: 'relative' }}>
                    {/* Ambient glow */}
                    <div style={{ position: 'absolute', top: 0, right: 0, width: 256, height: 256, background: 'rgba(139, 214, 180, 0.1)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
                    <div className="flex justify-between items-start" style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
                      <div>
                        <h3 className="text-headline-md" style={{ marginBottom: 8 }}>CV Extraction Summary</h3>
                        <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>Parsed data from submitted PDF.</p>
                      </div>
                      <div className="chip chip-secondary flex items-center gap-2">
                        <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                        Verified Parse
                      </div>
                    </div>
                    <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
                      <pre style={{
                        fontFamily: 'monospace',
                        fontSize: 12,
                        lineHeight: 1.6,
                        color: 'var(--on-surface-variant)',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}>
                        {candidateDetail.raw_text || 'No text extracted'}
                      </pre>
                    </div>
                  </section>

                  {/* Right Pane: AI Feedback */}
                  <section style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: 24, overflow: 'hidden' }}>
                    {candidateDetail.evaluation ? (
                      <>
                        {/* Match Score Card */}
                        <div className="glass-panel flex items-center gap-8" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(34,42,61,0.5), rgba(11,19,38,0.5))' }}>
                          <div style={{ position: 'relative', width: 100, height: 100, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '6px solid var(--surface-container)' }} />
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '6px solid var(--secondary)', borderRight: 'transparent', borderBottom: 'transparent', transform: 'rotate(45deg)' }} />
                            <span style={{ fontSize: 36, fontWeight: 700, color: 'var(--secondary)', lineHeight: 1 }}>
                              {Math.round(candidateDetail.evaluation.overall_score)}
                              <span style={{ fontSize: 16 }}>%</span>
                            </span>
                          </div>
                          <div style={{ flex: 1 }}>
                            <h3 className="gradient-text" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.2, marginBottom: 8 }}>
                              {candidateDetail.evaluation.overall_score >= 80 ? 'Excellent Role Fit' :
                               candidateDetail.evaluation.overall_score >= 60 ? 'Good Role Fit' : 'Needs Review'}
                            </h3>
                            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', marginBottom: 12 }}>
                              {candidateDetail.evaluation.role_fit_summary || 'AI analysis complete.'}
                            </p>
                            <div className="flex gap-2">
                              <span className="chip chip-secondary">High Technical Match</span>
                              <span className="chip chip-primary">Culture Fit: Promising</span>
                            </div>
                          </div>
                        </div>

                        {/* Dimensional Scores */}
                        <div className="glass-panel" style={{ padding: 20 }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {[
                              { label: 'Overall RAG Score', score: candidateDetail.evaluation.overall_score, color: 'var(--primary-container)' },
                              { label: 'Technical Skills Alignment', score: candidateDetail.evaluation.skills_score, color: 'var(--secondary)' },
                              { label: 'Experience Context Relevance', score: candidateDetail.evaluation.experience_score, color: 'var(--warning)' },
                              { label: 'Traits & Behavioral Fit', score: candidateDetail.evaluation.traits_score, color: 'var(--tertiary)' },
                            ].map((item) => (
                              <div key={item.label}>
                                <div className="flex justify-between items-center" style={{ marginBottom: 6 }}>
                                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--on-surface)' }}>{item.score ? `${Math.round(item.score)}%` : '—'}</span>
                                </div>
                                <div style={{ width: '100%', height: 8, background: 'var(--surface-variant)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', background: item.color, borderRadius: 'var(--radius-full)', transition: 'width 500ms ease', width: `${item.score || 0}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Strengths & Weaknesses */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ overflowY: 'auto' }}>
                          {/* Strengths */}
                          <div className="glass-panel glass-card-hover" style={{ padding: 16, background: 'var(--surface-container-low)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(139, 214, 180, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)' }}>trending_up</span>
                              </div>
                              <h4 style={{ fontSize: 16, fontWeight: 600, color: 'var(--secondary)' }}>Identified Strengths</h4>
                            </div>
                            <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {(candidateDetail.evaluation.strengths || []).map((s, i) => (
                                <li key={i} className="flex items-start gap-2" style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--secondary)', marginTop: 3, flexShrink: 0 }}>check</span>
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Weaknesses */}
                          <div className="glass-panel glass-card-hover accent-border-rose" style={{ padding: 16, background: 'var(--surface-container-low)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(229, 186, 211, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--tertiary)' }}>psychology</span>
                              </div>
                              <h4 style={{ fontSize: 16, fontWeight: 600, color: 'var(--tertiary)' }}>Areas to Probe</h4>
                            </div>
                            <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {(candidateDetail.evaluation.weaknesses || []).map((w, i) => (
                                <li key={i} className="flex items-start gap-2" style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--tertiary)', marginTop: 3, flexShrink: 0 }}>info</span>
                                  <span>{w}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Detailed Feedback */}
                        {candidateDetail.evaluation.detailed_feedback && (
                          <div className="glass-panel" style={{ padding: 16 }}>
                            <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)', marginBottom: 8 }}>Why this score?</h4>
                            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                              {candidateDetail.evaluation.detailed_feedback}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center glass-panel" style={{ padding: '64px 24px' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'var(--outline)', marginBottom: 12, display: 'block' }}>monitoring</span>
                        <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>AI Evaluation Pending</p>
                        <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 4 }}>Select "Evaluate All" to initiate RAG indexing.</p>
                      </div>
                    )}
                  </section>
                </div>
              ) : null}
            </div>
          </motion.div>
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
