import { Building2, Layers } from 'lucide-react';
import SkillTag from './SkillTag';

export interface JobData {
  id: string;
  title: string;
  level: string;
  description?: string;
  company?: string;
  industry?: string;
  skills?: string[];
  skill_count?: number;
}

interface JobCardProps {
  job: JobData;
  onClick?: () => void;
  matchPercentage?: number;
  actions?: React.ReactNode;
}

export default function JobCard({ job, onClick, matchPercentage, actions }: JobCardProps) {
  const getLevelClass = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'entry':
        return 'level-entry';
      case 'senior':
        return 'level-senior';
      default:
        return 'level-mid';
    }
  };

  return (
    <div className="card" style={{ cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <h3 className="card-title" style={{ marginBottom: '0.25rem' }}>{job.title}</h3>
          <div className="card-meta">
            {job.company && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Building2 size={14} />
                {job.company}
              </span>
            )}
            {job.level && (
              <span className={`level-badge ${getLevelClass(job.level)}`}>
                {job.level}
              </span>
            )}
          </div>
        </div>

        {typeof matchPercentage === 'number' && (
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: matchPercentage >= 70 ? 'var(--accent-green)' : matchPercentage >= 40 ? 'var(--accent-orange)' : 'var(--accent-red)'
            }}>
              {Math.round(matchPercentage)}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Match</div>
          </div>
        )}
      </div>

      {job.description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem', lineHeight: 1.5 }}>
          {job.description}
        </p>
      )}

      {job.skills && job.skills.length > 0 && (
        <div style={{ marginTop: '0.75rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Layers size={12} /> Required Skills ({job.skills.length})
          </div>
          <div className="skills-container">
            {job.skills.slice(0, 6).map((skill) => (
              <SkillTag key={skill} name={skill} variant="neutral" />
            ))}
            {job.skills.length > 6 && (
              <span className="skill-tag skill-tag-neutral">+{job.skills.length - 6} more</span>
            )}
          </div>
        </div>
      )}

      {actions && (
        <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }} onClick={e => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </div>
  );
}
