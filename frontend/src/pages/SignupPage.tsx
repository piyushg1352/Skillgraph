import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GitBranch, UserPlus, Code, Building, AlertCircle } from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'developer' | 'job_poster'>('developer');
  const [companyName, setCompanyName] = useState('');
  const [companyIndustry, setCompanyIndustry] = useState('Technology');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      await signup({
        name,
        email,
        password,
        role,
        company_name: role === 'job_poster' ? companyName || name : undefined,
        company_industry: role === 'job_poster' ? companyIndustry : undefined,
      });

      if (role === 'job_poster') {
        navigate('/poster');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Account creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '460px' }}>
        <div className="card-glass">
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.35rem', fontWeight: 800 }}>
              <GitBranch size={24} style={{ color: 'var(--accent-purple)' }} />
              <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                SkillGraph
              </span>
            </Link>
          </div>

          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Register and create your node in the graph</p>

          {error && (
            <div className="auth-error">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            <input type="text" style={{ display: 'none' }} tabIndex={-1} />
            <input type="password" style={{ display: 'none' }} tabIndex={-1} />

            <div className="form-group">
              <label className="form-label">I want to join as</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <button
                  type="button"
                  className={`btn ${role === 'developer' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.65rem' }}
                  onClick={() => setRole('developer')}
                >
                  <Code size={16} /> Developer
                </button>
                <button
                  type="button"
                  className={`btn ${role === 'job_poster' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '0.65rem' }}
                  onClick={() => setRole('job_poster')}
                >
                  <Building size={16} /> Job Poster
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder={role === 'developer' ? 'e.g. Piyush Sharma' : 'e.g. Acme Recruiter'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Choose a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {role === 'job_poster' && (
              <>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. TechCorp AI"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Industry</label>
                  <select
                    className="form-select"
                    value={companyIndustry}
                    onChange={(e) => setCompanyIndustry(e.target.value)}
                  >
                    <option value="Software">Software</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="FinTech">FinTech</option>
                    <option value="Cloud">Cloud</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Data">Data & Analytics</option>
                  </select>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem' }} disabled={loading}>
              {loading ? (
                <div className="spinner" style={{ width: 18, height: 18 }} />
              ) : (
                <>
                  <UserPlus size={16} /> Complete Registration
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--accent-purple)' }}>Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
