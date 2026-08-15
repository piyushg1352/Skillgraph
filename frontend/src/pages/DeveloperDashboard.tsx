import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, apiPost, apiDelete, apiPut } from '../api/client';
import SkillTag from '../components/SkillTag';
import SkillSelector from '../components/SkillSelector';
import { Plus, Briefcase, FolderGit2, Sparkles, CheckCircle2, Edit2, Save, X, Trash2, Info } from 'lucide-react';

interface Skill {
  name: string;
  category: string;
}

interface Project {
  name: string;
  category: string;
  technologies: { name: string; category: string }[];
}

interface Profile {
  email: string;
  name: string;
  role: string;
  person_name: string;
  person_role: string;
}

export default function DeveloperDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [addingSkill, setAddingSkill] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState('');

  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectCategory, setProjectCategory] = useState('Web');
  const [projectTechs, setProjectTechs] = useState<string[]>([]);

  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profData, skillsData, projectsData] = await Promise.all([
        apiGet<Profile>('/developer/profile'),
        apiGet<{ skills: Skill[] }>('/developer/skills'),
        apiGet<{ projects: Project[] }>('/developer/projects'),
      ]);
      setProfile(profData);
      setNameInput(profData.person_name || profData.name);
      setRoleInput(profData.person_role || 'Developer');
      setSkills(skillsData.skills);
      setProjects(projectsData.projects);
    } catch (err: any) {
      console.error('Failed to load developer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showMessage = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3500);
  };

  const handleAddSkill = async (skillName: string) => {
    try {
      await apiPost('/developer/skills', { skill_name: skillName });
      showMessage(`Added "${skillName}" to your skills!`);
      setAddingSkill(false);
      const skillsData = await apiGet<{ skills: Skill[] }>('/developer/skills');
      setSkills(skillsData.skills);
    } catch (err: any) {
      alert(err.message || 'Could not add skill');
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    if (!confirm(`Remove "${skillName}" from your skills?`)) return;
    try {
      await apiDelete(`/developer/skills/${encodeURIComponent(skillName)}`);
      showMessage(`Removed "${skillName}"`);
      setSkills(skills.filter((s) => s.name !== skillName));
    } catch (err: any) {
      alert(err.message || 'Could not remove skill');
    }
  };

  const handleSaveProfile = async () => {
    try {
      await apiPut('/developer/profile', {
        name: nameInput,
        role: roleInput,
      });
      showMessage('Profile updated successfully');
      setEditingProfile(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Could not update profile');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    try {
      await apiPost('/developer/projects', {
        name: projectName.trim(),
        category: projectCategory,
        technologies: projectTechs,
      });
      showMessage(`Added project "${projectName}" to your graph portfolio!`);
      setShowAddProjectModal(false);
      setProjectName('');
      setProjectCategory('Web');
      setProjectTechs([]);
      const projectsData = await apiGet<{ projects: Project[] }>('/developer/projects');
      setProjects(projectsData.projects);
    } catch (err: any) {
      alert(err.message || 'Could not add project');
    }
  };

  const handleDeleteProject = async (name: string) => {
    if (!confirm(`Remove project "${name}" from your portfolio?`)) return;
    try {
      await apiDelete(`/developer/projects/${encodeURIComponent(name)}`);
      showMessage(`Removed project "${name}"`);
      setProjects(projects.filter((p) => p.name !== name));
    } catch (err: any) {
      alert(err.message || 'Could not remove project');
    }
  };

  if (loading) {
    return (
      <div className="page-container loading">
        <div className="spinner" />
      </div>
    );
  }

  const skillsByCategory = skills.reduce((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <div className="page-container">
      {actionMessage && (
        <div
          style={{
            position: 'fixed',
            top: '75px',
            right: '24px',
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--accent-green)',
            color: 'var(--text-primary)',
            padding: '0.65rem 1.15rem',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
          <span>{actionMessage}</span>
        </div>
      )}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Developer Dashboard</h1>
          <p className="page-subtitle">Manage your graph skills, projects, and explore AI matched jobs</p>
        </div>

        <button className="btn btn-primary" onClick={() => navigate('/jobs')}>
          <Briefcase size={16} /> Explore All Jobs
        </button>
      </div>

      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-value">{skills.length}</div>
          <div className="stat-label">Direct Skills</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{projects.length}</div>
          <div className="stat-label">Portfolio Projects</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Object.keys(skillsByCategory).length}</div>
          <div className="stat-label">Skill Domains</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div className="developer-avatar" style={{ width: 44, height: 44, fontSize: '1.1rem' }}>
              {(profile?.person_name || profile?.name || 'D').charAt(0)}
            </div>
            <div>
              {editingProfile ? (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="form-input"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    style={{ width: '180px' }}
                    placeholder="Your Name"
                  />
                  <input
                    type="text"
                    className="form-input"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                    style={{ width: '180px' }}
                    placeholder="Role title"
                  />
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{profile?.person_name || profile?.name}</h2>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {profile?.person_role || 'Developer'} • {profile?.email}
                  </div>
                </>
              )}
            </div>
          </div>

          <div>
            {editingProfile ? (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary btn-sm" onClick={handleSaveProfile}>
                  <Save size={14} /> Save
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditingProfile(false)}>
                  <X size={14} /> Cancel
                </button>
              </div>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={() => setEditingProfile(true)}>
                <Edit2 size={14} /> Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <div className="section-title">
            <Sparkles size={20} /> My Skills Graph ({skills.length})
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setAddingSkill(!addingSkill)}
          >
            <Plus size={14} /> {addingSkill ? 'Close' : 'Add Skill'}
          </button>
        </div>

        {addingSkill && (
          <div className="card-glass has-dropdown" style={{ marginBottom: '1.25rem', position: 'relative', zIndex: 100 }}>
            <label className="form-label">Search skills or type custom skill</label>
            <SkillSelector
              onSelect={handleAddSkill}
              excludeSkills={skills.map((s) => s.name)}
              placeholder="e.g. React, FastAPI, Python, Docker, PyTorch..."
            />
          </div>
        )}

        {skills.length === 0 ? (
          <div className="card empty-state">
            <Sparkles />
            <div className="empty-state-text">No skills added yet</div>
            <div className="empty-state-hint">Add skills above to start matching with open opportunities.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {Object.entries(skillsByCategory).map(([category, catSkills]) => (
              <div key={category} className="card">
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {category} ({catSkills.length})
                </div>
                <div className="skills-container">
                  {catSkills.map((skill) => (
                    <SkillTag
                      key={skill.name}
                      name={skill.name}
                      variant="neutral"
                      onRemove={() => handleRemoveSkill(skill.name)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="section" style={{ marginTop: '2.5rem' }}>
        <div className="section-header">
          <div>
            <div className="section-title">
              <FolderGit2 size={20} /> Portfolio Projects ({projects.length})
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
              <Info size={13} style={{ color: 'var(--accent-purple)' }} />
              Technologies used in your projects are automatically recognized as applied skills in job matches!
            </div>
          </div>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddProjectModal(true)}
          >
            <Plus size={14} /> Add Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="card empty-state">
            <FolderGit2 />
            <div className="empty-state-text">No projects added yet</div>
            <div className="empty-state-hint">Click "+ Add Project" to record projects and their technologies in your graph.</div>
          </div>
        ) : (
          <div className="grid-2">
            {projects.map((project) => (
              <div key={project.name} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.2rem' }}>
                      {project.name}
                    </h3>
                    <span className="role-badge" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                      {project.category}
                    </span>
                  </div>

                  <button
                    className="btn btn-ghost btn-sm"
                    title="Delete Project"
                    style={{ color: 'var(--accent-red)' }}
                    onClick={() => handleDeleteProject(project.name)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {project.technologies && project.technologies.length > 0 && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                      Technologies / Stack:
                    </div>
                    <div className="skills-container">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech.name}
                          className="skill-tag"
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)',
                          }}
                        >
                          {tech.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddProjectModal && (
        <div className="modal-overlay" onClick={() => setShowAddProjectModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Project to Graph</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddProjectModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. AI Resume Analyzer, Payment Gateway"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={projectCategory}
                  onChange={(e) => setProjectCategory(e.target.value)}
                >
                  <option value="Web">Web Application</option>
                  <option value="AI">AI & Machine Learning</option>
                  <option value="Cloud">Cloud & Infrastructure</option>
                  <option value="FinTech">FinTech</option>
                  <option value="HealthTech">HealthTech</option>
                  <option value="Data">Data Engineering</option>
                  <option value="Mobile">Mobile App</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Technologies Used</label>
                <SkillSelector
                  onSelect={(tech) => {
                    if (!projectTechs.includes(tech)) {
                      setProjectTechs([...projectTechs, tech]);
                    }
                  }}
                  excludeSkills={projectTechs}
                  placeholder="Search and select technologies (e.g. FastAPI, React)..."
                />

                {projectTechs.length > 0 && (
                  <div className="skills-container" style={{ marginTop: '0.65rem' }}>
                    {projectTechs.map((tech) => (
                      <SkillTag
                        key={tech}
                        name={tech}
                        variant="neutral"
                        onRemove={() => setProjectTechs(projectTechs.filter((t) => t !== tech))}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddProjectModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Plus size={16} /> Add to Graph
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
