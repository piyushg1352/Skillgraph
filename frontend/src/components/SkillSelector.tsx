import { useState, useEffect, useRef } from 'react';
import { apiGet } from '../api/client';
import { Search, Plus, X, Tag } from 'lucide-react';

interface Skill {
  name: string;
  category: string;
}

interface SkillSelectorProps {
  onSelect: (skillName: string) => void;
  excludeSkills?: string[];
  placeholder?: string;
}

export default function SkillSelector({
  onSelect,
  excludeSkills = [],
  placeholder = 'Search skills or type custom skill...',
}: SkillSelectorProps) {
  const [query, setQuery] = useState('');
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiGet<{ skills: Skill[] }>('/skills', true)
      .then((data) => {
        setAllSkills(data.skills || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filtered = allSkills.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase().trim()) &&
      !excludeSkills.some((ex) => ex.toLowerCase() === s.name.toLowerCase())
  );

  const isExactMatch = allSkills.some(
    (s) => s.name.toLowerCase() === query.toLowerCase().trim()
  );

  const handleSelect = (name: string) => {
    onSelect(name.trim());
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!query.trim()) return;
      const exact = filtered.find(
        (s) => s.name.toLowerCase() === query.toLowerCase().trim()
      );
      if (exact) {
        handleSelect(exact.name);
      } else {
        handleSelect(query.trim());
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="skill-selector" ref={wrapperRef}>
      <div className="skill-selector-input-container">
        <Search size={16} className="skill-selector-search-icon" />
        <input
          type="text"
          className="form-input skill-selector-input"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {query && (
          <button
            type="button"
            className="skill-selector-clear-btn"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div className="skill-selector-dropdown">
          {filtered.map((skill) => (
            <div
              key={skill.name}
              className="skill-selector-option"
              onClick={() => handleSelect(skill.name)}
            >
              <div className="skill-selector-option-name">
                <Tag size={13} style={{ color: 'var(--accent-purple)', opacity: 0.8 }} />
                <span>{skill.name}</span>
              </div>
              <span className="skill-selector-option-category">{skill.category}</span>
            </div>
          ))}

          {!isExactMatch && query.trim().length > 0 && (
            <div
              className="skill-selector-option skill-selector-custom-option"
              onClick={() => handleSelect(query.trim())}
            >
              <div className="skill-selector-option-name">
                <Plus size={14} style={{ color: 'var(--accent-green)' }} />
                <span>Add custom skill <strong>"{query.trim()}"</strong></span>
              </div>
              <span className="skill-selector-option-category" style={{ background: 'var(--accent-green-bg)', color: '#34d399' }}>
                New Skill
              </span>
            </div>
          )}

          {filtered.length === 0 && isExactMatch && (
            <div className="skill-selector-empty">
              Already selected
            </div>
          )}
        </div>
      )}
    </div>
  );
}
