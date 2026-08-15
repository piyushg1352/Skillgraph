import { useState, useEffect, useRef } from 'react';
import { apiGet } from '../api/client';

interface Skill {
  name: string;
  category: string;
}

interface SkillSelectorProps {
  onSelect: (skillName: string) => void;
  excludeSkills?: string[];
  placeholder?: string;
}

export default function SkillSelector({ onSelect, excludeSkills = [], placeholder = 'Search skills...' }: SkillSelectorProps) {
  const [query, setQuery] = useState('');
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiGet<{ skills: Skill[] }>('/skills', true).then(data => {
      setAllSkills(data.skills);
    });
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
    s =>
      s.name.toLowerCase().includes(query.toLowerCase()) &&
      !excludeSkills.includes(s.name)
  );

  const handleSelect = (name: string) => {
    onSelect(name);
    setQuery('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      const exact = filtered.find(s => s.name.toLowerCase() === query.toLowerCase());
      if (exact) {
        handleSelect(exact.name);
      } else if (query.trim().length > 0) {
        handleSelect(query.trim());
      }
    }
  };

  return (
    <div className="skill-selector" ref={wrapperRef}>
      <div className="skill-selector-input-wrapper">
        <input
          type="text"
          className="form-input"
          placeholder={placeholder}
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
      </div>

      {isOpen && query && filtered.length > 0 && (
        <div className="skill-selector-dropdown">
          {filtered.slice(0, 10).map(skill => (
            <div
              key={skill.name}
              className="skill-selector-option"
              onClick={() => handleSelect(skill.name)}
            >
              <span>{skill.name}</span>
              <span className="skill-selector-option-category">{skill.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
