import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiGet } from '../api/client';
import JobCard, { type JobData } from '../components/JobCard';
import { Search, Filter, Briefcase } from 'lucide-react';

export default function BrowseJobsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [jobs, setJobs] = useState<JobData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const data = await apiGet<{ jobs: JobData[] }>('/jobs', true);
        setJobs(data.jobs);
      } catch (err: any) {
        console.error('Failed to fetch jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (job.company && job.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (job.skills && job.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesLevel =
      levelFilter === 'all' || (job.level && job.level.toLowerCase() === levelFilter.toLowerCase());

    return matchesSearch && matchesLevel;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Explore Opportunities</h1>
        <p className="page-subtitle">
          {user?.role === 'developer'
            ? 'Click any job to see your real-time skill match and missing graph dependencies'
            : 'Browse all active tech opportunities available across the platform'}
        </p>
      </div>

      <div
        className="card-glass"
        style={{
          marginBottom: '2rem',
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search by job title, company, or skill (e.g. React, Python)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <select
            className="form-select"
            style={{ width: '160px' }}
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
          >
            <option value="all">All Levels</option>
            <option value="entry">Entry Level</option>
            <option value="mid">Mid Level</option>
            <option value="senior">Senior Level</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner" />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card empty-state">
          <Briefcase />
          <div className="empty-state-text">No jobs found matching your criteria</div>
          <div className="empty-state-hint">Try adjusting your search terms or filters.</div>
        </div>
      ) : (
        <div className="grid-2">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onClick={() => navigate(`/jobs/${encodeURIComponent(job.id)}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
