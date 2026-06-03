import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import jobsAPI from '../api/jobs';

const behavioralTraits = ['Leadership', 'Analytical', 'Communication', 'Adaptable', 'Creative', 'Detail-Oriented', 'Collaborative', 'Problem Solving'];

export default function JobFormPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    department: '',
    description: '',
    mandatory_skills: [],
    preferred_skills: [],
    min_experience_years: 0,
    behavioral_traits: [],
    weightage_config: { skills: 40, experience: 30, traits: 30 },
    status: 'active',
  });
  const [skillInput, setSkillInput] = useState('');
  const [preferredInput, setPreferredInput] = useState('');
  const [strictness, setStrictness] = useState(75);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const addSkill = (field, value) => {
    const trimmed = value.trim();
    if (trimmed && !form[field].includes(trimmed)) {
      setForm({ ...form, [field]: [...form[field], trimmed] });
    }
  };

  const removeSkill = (field, index) => {
    setForm({ ...form, [field]: form[field].filter((_, i) => i !== index) });
  };

  const toggleTrait = (trait) => {
    const current = form.behavioral_traits;
    if (current.includes(trait)) {
      setForm({ ...form, behavioral_traits: current.filter((t) => t !== trait) });
    } else {
      setForm({ ...form, behavioral_traits: [...current, trait] });
    }
  };

  const handleSubmit = async () => {
    if (!form.title || form.mandatory_skills.length === 0) {
      toast.error('Please provide a job title and at least one mandatory skill');
      return;
    }
    setLoading(true);
    try {
      const res = await jobsAPI.create(form);
      toast.success('Job created successfully!');
      navigate(`/jobs/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Breadcrumb Header */}
      <header style={{ marginBottom: 32 }}>
        <div className="flex items-center gap-2" style={{ color: 'var(--on-surface-variant)', marginBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Job Roles</span>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>New Evaluation</span>
        </div>
        <h2 className="text-display-lg" style={{ color: 'var(--on-surface)' }}>Define Requirements</h2>
        <p className="text-body-lg" style={{ color: 'var(--on-surface-variant)', marginTop: 8, maxWidth: 640 }}>
          Configure the role criteria and upload candidate resumes. Our AI engine will automatically align profiles against your specified metrics.
        </p>
      </header>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Requirements Form (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Role Specifications Card */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel"
            style={{ padding: 24 }}
          >
            <div className="flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 16, marginBottom: 20 }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontVariationSettings: "'FILL' 1" }}>work</span>
                <h3 className="text-headline-md" style={{ color: 'var(--on-surface)' }}>Role Specifications</h3>
              </div>
              <span className="chip chip-primary">Step 1</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Title & Department */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    Job Title
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="input"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    Department
                  </label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    className="input"
                  >
                    <option value="">Select department...</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                  Role Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the role responsibilities, team, and expectations..."
                  className="input"
                  rows={4}
                />
              </div>

              {/* Required Skills */}
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                  Required Skills (Press Enter to add)
                </label>
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill('mandatory_skills', skillInput);
                      setSkillInput('');
                    }
                  }}
                  placeholder="e.g. React, TypeScript, Node.js"
                  className="input"
                />
                <div className="flex flex-wrap gap-2" style={{ marginTop: 12 }}>
                  {form.mandatory_skills.map((skill, i) => (
                    <span key={i} className="chip chip-primary" style={{ cursor: 'pointer' }}>
                      {skill}
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 14, cursor: 'pointer' }}
                        onClick={() => removeSkill('mandatory_skills', i)}
                      >
                        close
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience & Strictness */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    Minimum Experience
                  </label>
                  <select
                    value={form.min_experience_years}
                    onChange={(e) => setForm({ ...form, min_experience_years: parseInt(e.target.value) || 0 })}
                    className="input"
                  >
                    <option value={0}>Entry Level (0-2 years)</option>
                    <option value={3}>Mid Level (3-5 years)</option>
                    <option value={5}>Senior Level (5+ years)</option>
                    <option value={8}>Director Level (8+ years)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                    Evaluation Strictness
                  </label>
                  <div className="flex items-center gap-4" style={{ marginTop: 12 }}>
                    <input
                      type="range"
                      min={1}
                      max={100}
                      value={strictness}
                      onChange={(e) => setStrictness(parseInt(e.target.value))}
                      style={{
                        width: '100%',
                        height: 8,
                        borderRadius: 'var(--radius-full)',
                        appearance: 'none',
                        background: 'var(--surface-container-highest)',
                        cursor: 'pointer',
                        accentColor: 'var(--primary)',
                      }}
                    />
                    <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--primary)', minWidth: 40 }}>
                      {strictness}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Behavioral Targeting Card */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel"
            style={{ padding: 24 }}
          >
            <div className="flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 16, marginBottom: 16 }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ color: 'var(--secondary)', fontVariationSettings: "'FILL' 1" }}>psychology</span>
                <h3 className="text-headline-md" style={{ color: 'var(--on-surface)' }}>Behavioral Targeting</h3>
              </div>
              <span className="chip chip-surface" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Optional</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)', marginBottom: 16 }}>
              Select AI-monitored traits to prioritize during CV analysis.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {behavioralTraits.map((trait) => {
                const isSelected = form.behavioral_traits.includes(trait);
                return (
                  <label
                    key={trait}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: 12,
                      border: `1px solid ${isSelected ? 'rgba(192, 193, 255, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
                      background: isSelected ? 'rgba(192, 193, 255, 0.1)' : 'var(--surface-container)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      transition: 'all 200ms ease',
                      gap: 8,
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'var(--surface-container)';
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleTrait(trait)}
                      style={{
                        accentColor: 'var(--primary)',
                        borderRadius: 'var(--radius-xs)',
                      }}
                    />
                    <span style={{ fontSize: 12, fontWeight: 600, color: isSelected ? 'var(--on-surface)' : 'var(--on-surface-variant)' }}>
                      {trait}
                    </span>
                  </label>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* Right Column: Preferred Skills & Submit (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-6">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-modal accent-border-high"
            style={{ padding: 24 }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ color: 'var(--secondary)', fontVariationSettings: "'FILL' 1" }}>tune</span>
                <h3 className="text-headline-md" style={{ color: 'var(--on-surface)' }}>Additional Config</h3>
              </div>
              <span className="chip chip-primary">Step 2</span>
            </div>

            {/* Preferred Skills */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 8 }}>
                Preferred Skills (Nice-to-have)
              </label>
              <input
                value={preferredInput}
                onChange={(e) => setPreferredInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill('preferred_skills', preferredInput);
                    setPreferredInput('');
                  }
                }}
                placeholder="e.g. Docker, GraphQL"
                className="input"
              />
              <div className="flex flex-wrap gap-2" style={{ marginTop: 12 }}>
                {form.preferred_skills.map((skill, i) => (
                  <span key={i} className="chip chip-secondary" style={{ cursor: 'pointer' }}>
                    {skill}
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 14, cursor: 'pointer' }}
                      onClick={() => removeSkill('preferred_skills', i)}
                    >
                      close
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Weightage Sliders */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--on-surface-variant)', marginBottom: 12 }}>
                Scoring Weights (must total 100%)
              </label>
              {['skills', 'experience', 'traits'].map((key) => (
                <div key={key} style={{ marginBottom: 12 }}>
                  <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--on-surface-variant)', textTransform: 'capitalize' }}>{key}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)' }}>{form.weightage_config[key]}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={form.weightage_config[key]}
                    onChange={(e) => {
                      setForm({
                        ...form,
                        weightage_config: { ...form.weightage_config, [key]: parseInt(e.target.value) || 0 },
                      });
                    }}
                    style={{
                      width: '100%',
                      height: 6,
                      borderRadius: 'var(--radius-full)',
                      appearance: 'none',
                      background: 'var(--surface-container-highest)',
                      cursor: 'pointer',
                      accentColor: 'var(--primary)',
                    }}
                  />
                </div>
              ))}
              {(() => {
                const sum = Object.values(form.weightage_config).reduce((a, b) => a + b, 0);
                return (
                  <div
                    className="flex items-center gap-2"
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-md)',
                      background: sum === 100 ? 'rgba(139, 214, 180, 0.1)' : 'rgba(255, 180, 171, 0.1)',
                      border: `1px solid ${sum === 100 ? 'rgba(139, 214, 180, 0.3)' : 'rgba(255, 180, 171, 0.3)'}`,
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: sum === 100 ? 'var(--secondary)' : 'var(--error)' }}>
                      {sum === 100 ? 'check_circle' : 'info'}
                    </span>
                    <span style={{ fontSize: 13, color: sum === 100 ? 'var(--secondary)' : 'var(--error)' }}>
                      Total: {sum}% {sum !== 100 && '(must be 100%)'}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 12, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16 }}>
              <button
                onClick={() => navigate('/jobs')}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !form.title || form.mandatory_skills.length === 0}
                className="btn btn-primary"
                style={{ flex: 1, gap: 8 }}
              >
                {loading ? (
                  <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <>
                    <span>Run Alignment</span>
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </motion.section>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
