import { useState, useEffect } from 'react';
import { apiGet, apiPost, apiPut, apiDelete } from '../api/client';
import SkillTag from '../components/SkillTag';
import SkillSelector from '../components/SkillSelector';
import { Plus, Briefcase, Users, Trash2, Edit, CheckCircle2, Layers, X } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  level: string;
  description?: string;
  company?: string;
  skills?: string[];
  skill_count?: number;
}

interface MatchingDeveloper {
  name: string;
  role: string;
  matched_skills: { name: string; category: string }[];
  missing_skills: { name: string; category: string }[];
  matched_count: number;
  total_required: number;
  match_percentage: number;
}

export default function JobPosterDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [matchingDevs, setMatchingDevs] = useState<MatchingDeveloper[]>([]);
  const [devsLoading, setDevsLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLevel, setNewLevel] = useState('Mid');
  const [newDescription, setNewDescription] = useState('');
  const [initialSkills, setInitialSkills] = useState<string[]>([]);

  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLevel, setEditLevel] = useState('Mid');
  const [editDescription, setEditDescription] = useState('');

  const [managingSkillsJob, setManagingSkillsJob] = useState<Job | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await apiGet<{ jobs: Job[] }>('/jobs/my-jobs');
      setJobs(data.jobs);
      if (data.jobs.length > 0 && !selectedJob) {
        handleSelectJob(data.jobs[0]);
      }
    } catch (err: any) {
      console.error('Failed to load posted jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSelectJob = async (job: Job) => {
    setSelectedJob(job);
    try {
      setDevsLoading(true);
      const data = await apiGet<{ developers: MatchingDeveloper[] }>(
        `/jobs/${encodeURIComponent(job.id)}/matching-developers`
      );
      setMatchingDevs(data.developers || []);
    } catch (err: any) {
      console.error('Failed to load matching candidates:', err);
    } finally {
      setDevsLoading(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await apiPost<{ message: string; job: Job }>('/jobs', {
        title: newTitle.trim(),
        level: newLevel,
        description: newDescription.trim(),
      });

      const createdJobId = res.job.id;

      for (const skill of initialSkills) {
        await apiPost(`/jobs/${encodeURIComponent(createdJobId)}/skills`, {
          skill_name: skill,
        });
      }

      showNotify(`Job "${newTitle}" created successfully!`);
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
      setInitialSkills([]);
      await fetchJobs();
    } catch (err: any) {
      alert(err.message || 'Could not create job');
    }
  };

  const handleUpdateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;

    try {
      await apiPut(`/jobs/${encodeURIComponent(editingJob.id)}`, {
        title: editTitle,
        level: editLevel,
        description: editDescription,
      });

      showNotify('Job updated successfully');
      setEditingJob(null);
      await fetchJobs();
      if (selectedJob && selectedJob.id === editingJob.id) {
        handleSelectJob({
          ...selectedJob,
          title: editTitle,
          level: editLevel,
          description: editDescription,
        });
      }
    } catch (err: any) {
      alert(err.message || 'Could not update job');
    }
  };

  const handleDeleteJob = async (jobId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This will detach all skills and remove the job from the graph.`)) {
      return;
    }

    try {
      await apiDelete(`/jobs/${encodeURIComponent(jobId)}`);
      showNotify(`Deleted "${title}"`);
      if (selectedJob?.id === jobId) {
        setSelectedJob(null);
        setMatchingDevs([]);
      }
      await fetchJobs();
    } catch (err: any) {
      alert(err.message || 'Could not delete job');
    }
  };

  const handleAddSkillToJob = async (jobId: string, skillName: string) => {
    try {
      await apiPost(`/jobs/${encodeURIComponent(jobId)}/skills`, {
        skill_name: skillName,
      });
      showNotify(`Added "${skillName}" requirement`);
      const updatedJobs = jobs.map((j) => {
        if (j.id === jobId) {
          const prevSkills = j.skills || [];
          if (!prevSkills.includes(skillName)) {
            return { ...j, skills: [...prevSkills, skillName], skill_count: (j.skill_count || 0) + 1 };
          }
        }
        return j;
      });
      setJobs(updatedJobs);
      if (selectedJob?.id === jobId) {
        const updated = {
          ...selectedJob,
          skills: [...(selectedJob.skills || []), skillName],
        };
        setSelectedJob(updated);
        handleSelectJob(updated);
      }
      if (managingSkillsJob?.id === jobId) {
        setManagingSkillsJob({
          ...managingSkillsJob,
          skills: [...(managingSkillsJob.skills || []), skillName],
        });
      }
    } catch (err: any) {
      alert(err.message || 'Could not add skill');
    }
  };

  const handleRemoveSkillFromJob = async (jobId: string, skillName: string) => {
    try {
      await apiDelete(`/jobs/${encodeURIComponent(jobId)}/skills/${encodeURIComponent(skillName)}`);
      showNotify(`Removed "${skillName}" requirement`);
      const updatedJobs = jobs.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            skills: (j.skills || []).filter((s) => s !== skillName),
            skill_count: Math.max(0, (j.skill_count || 1) - 1),
          };
        }
        return j;
      });
      setJobs(updatedJobs);
      if (selectedJob?.id === jobId) {
        const updated = {
          ...selectedJob,
          skills: (selectedJob.skills || []).filter((s) => s !== skillName),
        };
        setSelectedJob(updated);
        handleSelectJob(updated);
      }
      if (managingSkillsJob?.id === jobId) {
        setManagingSkillsJob({
          ...managingSkillsJob,
          skills: (managingSkillsJob.skills || []).filter((s) => s !== skillName),
        });
      }
    } catch (err: any) {
      alert(err.message || 'Could not remove skill');
    }
  };

  return (
    <div className="page-container">
      {notification && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            right: '24px',
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--accent-green)',
            color: 'var(--text-primary)',
            padding: '0.75rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <CheckCircle2 size={18} style={{ color: 'var(--accent-green)' }} />
          <span>{notification}</span>
        </div>
      )}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Job Poster Workspace</h1>
          <p className="page-subtitle">Publish opportunities and identify matching talent ranked through CognoDB</p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus size={18} /> Post New Job
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner" />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(400px, 1.4fr)', gap: '1.5rem', alignItems: 'start' }}>
          <div>
            <div className="section-header">
              <div className="section-title">
                <Briefcase size={20} /> My Active Postings ({jobs.length})
              </div>
            </div>

            {jobs.length === 0 ? (
              <div className="card empty-state">
                <Briefcase />
                <div className="empty-state-text">No jobs posted yet</div>
                <div className="empty-state-hint">Click "+ Post New Job" to add a job to the graph.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {jobs.map((job) => {
                  const isSelected = selectedJob?.id === job.id;
                  return (
                    <div
                      key={job.id}
                      className="card"
                      style={{
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--accent-purple)' : 'var(--border-color)',
                        background: isSelected ? 'var(--bg-card-hover)' : 'var(--bg-card)',
                      }}
                      onClick={() => handleSelectJob(job)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>{job.title}</h3>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <span className="level-badge level-mid">{job.level}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {job.skills?.length || job.skill_count || 0} skills
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.25rem' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Edit Job Details"
                            onClick={() => {
                              setEditingJob(job);
                              setEditTitle(job.title);
                              setEditLevel(job.level || 'Mid');
                              setEditDescription(job.description || '');
                            }}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Delete Job"
                            style={{ color: 'var(--accent-red)' }}
                            onClick={() => handleDeleteJob(job.id, job.title)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {job.skills && job.skills.length > 0 && (
                        <div className="skills-container" style={{ marginTop: '0.5rem' }}>
                          {job.skills.slice(0, 4).map((s) => (
                            <SkillTag key={s} name={s} variant="neutral" />
                          ))}
                          {job.skills.length > 4 && (
                            <span className="skill-tag skill-tag-neutral">+{job.skills.length - 4}</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            {selectedJob ? (
              <div>
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{selectedJob.title}</h2>
                      <div className="card-meta" style={{ marginTop: '0.25rem' }}>
                        <span>{selectedJob.company}</span> • <span className="level-badge level-mid">{selectedJob.level}</span>
                      </div>
                    </div>

                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setManagingSkillsJob(selectedJob)}
                    >
                      <Layers size={14} /> Manage Required Skills
                    </button>
                  </div>

                  {selectedJob.description && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                      {selectedJob.description}
                    </p>
                  )}

                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>
                      Required Skills in Graph ({selectedJob.skills?.length || 0}):
                    </div>
                    {(!selectedJob.skills || selectedJob.skills.length === 0) ? (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        No skills specified yet. Add skills to start matching talent.
                      </p>
                    ) : (
                      <div className="skills-container">
                        {selectedJob.skills.map((s) => (
                          <SkillTag
                            key={s}
                            name={s}
                            variant="neutral"
                            onRemove={() => handleRemoveSkillFromJob(selectedJob.id, s)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="section">
                  <div className="section-header">
                    <div className="section-title">
                      <Users size={20} /> Ranked Matching Candidates ({matchingDevs.length})
                    </div>
                  </div>

                  {devsLoading ? (
                    <div className="loading" style={{ padding: '2rem' }}>
                      <div className="spinner" />
                    </div>
                  ) : matchingDevs.length === 0 ? (
                    <div className="card empty-state">
                      <Users />
                      <div className="empty-state-text">No matching developers found</div>
                      <div className="empty-state-hint">
                        Try adding different required skills or lower constraints to discover matching talent in the graph.
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {matchingDevs.map((dev) => (
                        <div key={dev.name} className="developer-row">
                          <div className="developer-info">
                            <div className="developer-avatar">{dev.name.charAt(0)}</div>
                            <div>
                              <div className="developer-name">{dev.name}</div>
                              <div className="developer-role">{dev.role}</div>

                              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginTop: '0.375rem' }}>
                                {dev.matched_skills.map((s) => (
                                  <SkillTag key={s.name} name={s.name} variant="matched" />
                                ))}
                                {dev.missing_skills.slice(0, 3).map((s) => (
                                  <SkillTag key={s.name} name={s.name} variant="missing" />
                                ))}
                                {dev.missing_skills.length > 3 && (
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                                    +{dev.missing_skills.length - 3} missing
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div style={{ textAlign: 'right', minWidth: '90px' }}>
                            <div
                              className="developer-match"
                              style={{
                                color:
                                  dev.match_percentage >= 70
                                    ? 'var(--accent-green)'
                                    : dev.match_percentage >= 40
                                    ? 'var(--accent-orange)'
                                    : 'var(--accent-red)',
                              }}
                            >
                              {Math.round(dev.match_percentage)}%
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {dev.matched_count}/{dev.total_required} skills
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card empty-state" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Briefcase />
                <div className="empty-state-text">Select a job to view candidates</div>
                <div className="empty-state-hint">Click any job on the left to run multi-hop candidate ranking.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Post a New Job</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCreateModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateJob}>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Senior Backend Engineer"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Experience Level</label>
                <select
                  className="form-select"
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                >
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Responsibilities, team context, key projects..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Add Required Skills</label>
                <SkillSelector
                  onSelect={(skill) => {
                    if (!initialSkills.includes(skill)) {
                      setInitialSkills([...initialSkills, skill]);
                    }
                  }}
                  excludeSkills={initialSkills}
                  placeholder="Search and select required skills..."
                />
                {initialSkills.length > 0 && (
                  <div className="skills-container" style={{ marginTop: '0.5rem' }}>
                    {initialSkills.map((s) => (
                      <SkillTag
                        key={s}
                        name={s}
                        variant="neutral"
                        onRemove={() => setInitialSkills(initialSkills.filter((x) => x !== s))}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Plus size={16} /> Create Job Posting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingJob && (
        <div className="modal-overlay" onClick={() => setEditingJob(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Job Details</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingJob(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateJob}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Level</label>
                <select
                  className="form-select"
                  value={editLevel}
                  onChange={(e) => setEditLevel(e.target.value)}
                >
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '80px' }}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingJob(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {managingSkillsJob && (
        <div className="modal-overlay" onClick={() => setManagingSkillsJob(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Required Skills for {managingSkillsJob.title}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setManagingSkillsJob(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Add a skill to this job:</label>
              <SkillSelector
                onSelect={(skill) => handleAddSkillToJob(managingSkillsJob.id, skill)}
                excludeSkills={managingSkillsJob.skills || []}
                placeholder="Search skills to require..."
              />
            </div>

            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Currently Required Skills ({managingSkillsJob.skills?.length || 0}):
              </div>
              <div className="skills-container">
                {managingSkillsJob.skills?.map((s) => (
                  <SkillTag
                    key={s}
                    name={s}
                    variant="neutral"
                    onRemove={() => handleRemoveSkillFromJob(managingSkillsJob.id, s)}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setManagingSkillsJob(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
