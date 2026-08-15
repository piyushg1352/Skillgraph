import { useNavigate } from 'react-router-dom';
import { Sparkles, UserPlus, LogIn, Cpu, Network, Zap } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-clean">
      <div style={{ maxWidth: '820px', width: '100%', zIndex: 1 }}>
        <div className="hero-badge">
          <Sparkles size={14} /> CognoDB Graph Engine
        </div>

        <h1 className="hero-title">
          Graph-Powered Talent & Skill Intelligence
        </h1>

        <p className="hero-description">
          Match developers and opportunities through real-time multi-hop graph traversals.
          Discover skill gaps, infer project competencies, and grow your graph dynamically.
        </p>

        <div className="hero-actions" style={{ marginBottom: '4rem' }}>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/signup')}>
            <UserPlus size={18} /> Create Account
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
            <LogIn size={18} /> Log In
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.25rem',
            textAlign: 'left',
          }}
        >
          <div className="card">
            <Cpu size={22} style={{ color: 'var(--accent-purple)', marginBottom: '0.65rem' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Multi-Hop Graph Matching
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Traverse <code>User → Person → Skill ← Job</code> and project-applied competencies to calculate real-time compatibility.
            </p>
          </div>

          <div className="card">
            <Network size={22} style={{ color: 'var(--accent-blue)', marginBottom: '0.65rem' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Skill Gap & Recommendations
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Detect missing dependencies and suggest high-value adjacent skills via graph <code>RELATED_TO</code> links.
            </p>
          </div>

          <div className="card">
            <Zap size={22} style={{ color: 'var(--accent-green)', marginBottom: '0.65rem' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Dynamic Graph Evolution
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Signups, skills, projects, and job postings create real nodes and relationships in CognoDB from the UI.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
