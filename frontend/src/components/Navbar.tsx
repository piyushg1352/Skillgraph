import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GitBranch, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (location.pathname === '/login' || location.pathname === '/signup') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path ? 'navbar-link active' : 'navbar-link';

  return (
    <nav className="navbar">
      <Link
        to={user ? (user.role === 'developer' ? '/dashboard' : '/poster') : '/'}
        className="navbar-brand"
      >
        <GitBranch size={20} style={{ color: 'var(--accent-purple)' }} />
        <span>SkillGraph</span>
      </Link>

      <div className="navbar-nav">
        {user ? (
          <>
            {user.role === 'developer' ? (
              <>
                <Link to="/dashboard" className={isActive('/dashboard')}>
                  Dashboard
                </Link>
                <Link to="/jobs" className={isActive('/jobs')}>
                  Browse Jobs
                </Link>
              </>
            ) : (
              <>
                <Link to="/poster" className={isActive('/poster')}>
                  Dashboard
                </Link>
                <Link to="/jobs" className={isActive('/jobs')}>
                  All Jobs
                </Link>
              </>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginLeft: '0.5rem', paddingLeft: '0.75rem', borderLeft: '1px solid var(--border-color)' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, lineHeight: 1.2 }}>{user.name}</div>
                <span className={`role-badge ${user.role === 'developer' ? 'role-badge-developer' : 'role-badge-poster'}`}>
                  {user.role === 'developer' ? 'Developer' : 'Job Poster'}
                </span>
              </div>

              <button className="btn btn-ghost" onClick={handleLogout} title="Logout" style={{ padding: '0.4rem' }}>
                <LogOut size={16} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-secondary btn-sm">
              Log In
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Create Account
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
