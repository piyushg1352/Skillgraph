import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiGet, apiPost } from '../api/client';
import SkillTag from '../components/SkillTag';
import MatchIndicator from '../components/MatchIndicator';
import { ArrowLeft, Building2, Briefcase, CheckCircle2, AlertTriangle, Lightbulb, Sparkles, Target } from 'lucide-react';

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
      setSuccessToast(`Added "${skillName}" to your skills!`);
      setTimeout(() => setSuccessToast(null), 3500);
      await fetchJobAndMatch();
    } catch (err: any) {
      alert(err.message || 'Could not add skill');
    } finally {
      setAddingSkill(null);
    }
  };

  const getMatchLabel = (pct: number) => {
    if (pct >= 70) return { icon: '🎯', text: 'Strong Match', color: 'var(--accent-green)', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' };
    if (pct >= 40) return { icon: '⚡', text: 'Moderate Match', color: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' };
    return { icon: '🌱', text: 'Growth Opportunity', color: 'var(--accent-red)', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' };
  };

  const getLevelColor = (level: string) => {
    if (level === 'Senior') return { bg: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: 'rgba(139,92,246,0.3)' };
    if (level === 'Entry') return { bg: 'rgba(16,185,129,0.1)', color: '#34d399', border: 'rgba(16,185,129,0.25)' };
    return { bg: 'rgba(56,189,248,0.1)', color: '#38bdf8', border: 'rgba(56,189,248,0.25)' };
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
          <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => navigate('/jobs')}>
            <ArrowLeft size={16} /> Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  const levelStyle = getLevelColor(job.level);
  const matchLabel = matchData ? getMatchLabel(matchData.match_percentage) : null;

  return (
    <div className="page-container">
      {successToast && (
        <div style={{
          position: 'fixed', top: '80px', right: '24px',
          background: 'rgba(17,24,39,0.95)', backdropFilter: 'blur(12px)',
          border: '1px solid var(--accent-green)', color: 'var(--text-primary)',
          padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 1000,
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          animation: 'fadeIn 0.3s ease',
        }}>
          <CheckCircle2 size={18} style={{ color: 'var(--accent-green)' }} />
          <span>{successToast}</span>
        </div>
      )}

      <button className="btn btn-ghost btn-sm" style={{ marginBottom: '1.75rem' }} onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(56,189,248,0.03) 100%)',
        border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)',
        padding: '2rem', marginBottom: '1.5rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{
                padding: '0.25rem 0.7rem', borderRadius: 'var(--radius-full)',
                fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
                background: levelStyle.bg, color: levelStyle.color, border: `1px solid ${levelStyle.border}`,
              }}>{job.level} Level</span>
              {job.industry && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Building2 size={13} /> {job.industry}
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem', lineHeight: 1.2 }}>
              {job.title}
            </h1>
            {job.company && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
                <Building2 size={15} /> {job.company}
              </div>
            )}
          </div>

          {matchData && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <MatchIndicator percentage={matchData.match_percentage} size={100} strokeWidth={8} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Your Match
              </span>
            </div>
          )}
        </div>

        {job.description && (
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: '1rem', fontSize: '0.95rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            {job.description}
          </p>
        )}
      </div>

      {user?.role === 'developer' && matchData && matchLabel && (
        <>
          <div style={{
            background: matchLabel.bg, border: `1px solid ${matchLabel.border}`,
            borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem',
            display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem',
          }}>
            <span style={{ fontSize: '1.25rem' }}>{matchLabel.icon}</span>
            <div>
              <div style={{ fontWeight: 700, color: matchLabel.color, fontSize: '0.95rem' }}>
                {matchLabel.text} — {Math.round(matchData.match_percentage)}% Compatibility
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                You have <strong style={{ color: 'var(--text-primary)' }}>{matchData.total_matched}</strong> of <strong style={{ color: 'var(--text-primary)' }}>{matchData.total_required}</strong> required skills
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.18)',
              borderRadius: 'var(--radius-lg)', padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-green)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.85rem' }}>
                <CheckCircle2 size={16} /> Matched Skills ({matchData.matched_skills.length})
              </div>
              {matchData.matched_skills.length === 0 ? (
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>None yet — add skills to your profile</p>
              ) : (
                <div className="skills-container">
                  {matchData.matched_skills.map((s) => (
                    <SkillTag key={s.name} name={s.name} variant="matched" />
                  ))}
                </div>
              )}
            </div>

            <div style={{
              background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.18)',
              borderRadius: 'var(--radius-lg)', padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-red)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.85rem' }}>
                <AlertTriangle size={16} /> Missing Skills ({matchData.missing_skills.length})
              </div>
              {matchData.missing_skills.length === 0 ? (
                <p style={{ fontSize: '0.83rem', color: 'var(--accent-green)' }}>🎉 You have all required skills!</p>
              ) : (
                <div className="skills-container">
                  {matchData.missing_skills.map((s) => (
                    <button
                      key={s.name}
                      disabled={addingSkill === s.name}
                      onClick={() => handleLearnSkill(s.name)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                        padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-full)',
                        background: 'rgba(244,63,94,0.1)', color: '#fb7185',
                        border: '1px solid rgba(244,63,94,0.28)',
                        fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                        transition: 'all 0.15s', opacity: addingSkill === s.name ? 0.5 : 1,
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(244,63,94,0.2)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(244,63,94,0.1)'; }}
                    >
                      {s.name}
                      <span style={{
                        width: 16, height: 16, borderRadius: '50%',
                        background: 'rgba(244,63,94,0.25)', display: 'inline-flex',
                        alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800,
                      }}>
                        {addingSkill === s.name ? '…' : '+'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {matchData.suggested_skills && matchData.suggested_skills.length > 0 && (
            <div style={{
              background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.18)',
              borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-purple)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <Lightbulb size={16} /> Graph Recommendations
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                Skills related to your gaps via <code style={{ background: 'rgba(255,255,255,0.06)', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>RELATED_TO</code> edges:
              </p>
              <div className="skills-container">
                {matchData.suggested_skills.map((s) => (
                  <span key={`${s.name}-${s.for_skill}`} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                    padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-full)',
                    background: 'rgba(139,92,246,0.1)', color: 'var(--accent-purple)',
                    border: '1px solid rgba(139,92,246,0.25)', fontSize: '0.75rem', fontWeight: 500,
                  }}>
                    <Sparkles size={11} /> {s.name}
                    <span style={{ opacity: 0.55, fontSize: '0.68rem' }}>for {s.for_skill}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)', padding: '1.5rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <Target size={14} /> All Required Skills ({job.skills?.length || 0})
        </div>
        <div className="skills-container">
          {job.skills?.length ? (
            job.skills.map((s) => <SkillTag key={s.name} name={s.name} variant="neutral" />)
          ) : (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No skills specified</span>
          )}
        </div>
      </div>
    </div>
  );
}
