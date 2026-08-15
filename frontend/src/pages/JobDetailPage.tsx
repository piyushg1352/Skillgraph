import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiGet, apiPost } from '../api/client';
import SkillTag from '../components/SkillTag';
import MatchIndicator from '../components/MatchIndicator';
import { ArrowLeft, Building2, Briefcase, CheckCircle2, AlertTriangle, Lightbulb, Plus, Sparkles } from 'lucide-react';

interface SkillObj {
  name: string;
  category?: string;
  for_skill?: string;
  is_direct?: boolean;
  is_project?: boolean;
  via_project?: string;
}

interface MatchResult {
  job_id: string;
  job_title: string;
  required_skills: SkillObj[];
  matched_skills: SkillObj[];
  missing_skills: SkillObj[];
  suggested_skills: SkillObj[];
  total_required: number;
  total_matched: number;
  match_percentage: number;
}

interface JobDetail {
  id: string;
  title: string;
  level: string;
  description?: string;
  company?: string;
  industry?: string;
  skills: SkillObj[];
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [matchData, setMatchData] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingSkill, setAddingSkill] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchJobAndMatch = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const jobData = await apiGet<JobDetail>(`/jobs/${encodeURIComponent(id)}`, true);
      setJob(jobData);

      if (user?.role === 'developer') {
        const matchRes = await apiGet<MatchResult>(`/jobs/${encodeURIComponent(id)}/match`);
        setMatchData(matchRes);
      }
    } catch (err: any) {
      console.error('Failed to load job match details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobAndMatch();
  }, [id, user]);

  const handleLearnSkill = async (skillName: string) => {
    try {
      setAddingSkill(skillName);
      await apiPost('/developer/skills', { skill_name: skillName });
      setSuccessToast(`Added "${skillName}" to your skills! Graph match updated.`);
      setTimeout(() => setSuccessToast(null), 3500);
      await fetchJobAndMatch();
    } catch (err: any) {
      alert(err.message || 'Could not add skill');
    } finally {
      setAddingSkill(null);
    }
  };

  if (loading) {
    return (
      <div className="page-container loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="page-container">
        <div className="card empty-state">
          <Briefcase />
          <div className="empty-state-text">Job not found</div>
          <button className="btn btn-secondary mt-2" onClick={() => navigate('/jobs')}>
            <ArrowLeft size={16} /> Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {successToast && (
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
          <span>{successToast}</span>
        </div>
      )}

      <button
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: '1.5rem' }}
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="job-detail-header">
        <h1 className="job-detail-title">{job.title}</h1>
        <div className="job-detail-meta">
          {job.company && (
            <div className="job-detail-meta-item">
              <Building2 size={16} />
              <span style={{ fontWeight: 600 }}>{job.company}</span>
              {job.industry && <span style={{ color: 'var(--text-muted)' }}>({job.industry})</span>}
            </div>
          )}
          <span className="level-badge level-mid">{job.level || 'Mid'} Level</span>
        </div>
      </div>

      {user?.role === 'developer' && matchData && (
        <div className="match-section">
          <div className="match-header">
            <MatchIndicator percentage={matchData.match_percentage} size={110} strokeWidth={9} />
            <div className="match-details">
              <h3>
                {matchData.match_percentage >= 70
                  ? '🎯 Strong Match for this Role'
                  : matchData.match_percentage >= 40
                  ? '⚡ Moderate Match — Some Skill Gaps'
                  : '🌱 Growth Opportunity — Requires New Skills'}
              </h3>
              <p>
                You possess <strong>{matchData.total_matched}</strong> out of{' '}
                <strong>{matchData.total_required}</strong> required graph skills (
                {Math.round(matchData.match_percentage)}%).
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div className="card" style={{ background: 'rgba(16, 185, 129, 0.04)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
              <div className="match-skills-label" style={{ color: 'var(--accent-green)' }}>
                <CheckCircle2 size={16} /> Matched Skills ({matchData.matched_skills.length})
              </div>
              {matchData.matched_skills.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>None yet</p>
              ) : (
                <div className="skills-container">
                  {matchData.matched_skills.map((s) => (
                    <div key={s.name} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <SkillTag name={s.name} variant="matched" />
                      {s.via_project && !s.is_direct && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            padding: '0.15rem 0.45rem',
                            borderRadius: 'var(--radius-full)',
                            background: 'rgba(99, 102, 241, 0.15)',
                            color: '#a5b4fc',
                            border: '1px solid rgba(99, 102, 241, 0.3)',
                          }}
                          title={`Inferred from your project "${s.via_project}"`}
                        >
                          via {s.via_project}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ background: 'rgba(239, 68, 68, 0.04)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
              <div className="match-skills-label" style={{ color: 'var(--accent-red)' }}>
                <AlertTriangle size={16} /> Missing Skills ({matchData.missing_skills.length})
              </div>
              {matchData.missing_skills.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--accent-green)' }}>
                  🎉 You have all required skills!
                </p>
              ) : (
                <div className="skills-container">
                  {matchData.missing_skills.map((s) => (
                    <div
                      key={s.name}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.375rem',
                      }}
                    >
                      <SkillTag name={s.name} variant="missing" />
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                        title="Add to my skills graph"
                        disabled={addingSkill === s.name}
                        onClick={() => handleLearnSkill(s.name)}
                      >
                        <Plus size={10} /> Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {matchData.suggested_skills && matchData.suggested_skills.length > 0 && (
            <div className="card-glass" style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--accent-purple)', fontWeight: 600, fontSize: '0.9rem' }}>
                <Lightbulb size={18} /> Graph Recommendations (Related Knowledge)
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                Based on graph relationships (<code>RELATED_TO</code>), learning these related skills will help you bridge the gaps:
              </p>
              <div className="skills-container">
                {matchData.suggested_skills.map((s) => (
                  <span
                    key={`${s.name}-${s.for_skill}`}
                    className="skill-tag"
                    style={{
                      background: 'rgba(139, 92, 246, 0.1)',
                      color: 'var(--accent-purple)',
                      border: '1px solid rgba(139, 92, 246, 0.25)',
                    }}
                  >
                    <Sparkles size={12} /> {s.name} <span style={{ opacity: 0.6, fontSize: '0.7rem' }}>(for {s.for_skill})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="card-title" style={{ fontSize: '1.1rem' }}>Job Overview</h3>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          {job.description ||
            `This is an exciting opportunity for a ${job.level || 'Mid'}-level ${job.title} to work on cutting-edge systems at ${job.company || 'our company'}.`}
        </p>

        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          All Required Skills ({job.skills?.length || 0})
        </h4>
        <div className="skills-container">
          {job.skills?.map((s) => (
            <SkillTag key={s.name} name={s.name} variant="neutral" />
          ))}
        </div>
      </div>
    </div>
  );
}
