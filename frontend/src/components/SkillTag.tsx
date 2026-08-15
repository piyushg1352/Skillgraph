import { X } from 'lucide-react';

interface SkillTagProps {
  name: string;
  variant?: 'neutral' | 'matched' | 'missing';
  onRemove?: () => void;
}

export default function SkillTag({ name, variant = 'neutral', onRemove }: SkillTagProps) {
  return (
    <span className={`skill-tag skill-tag-${variant}`}>
      {name}
      {onRemove && (
        <span className="skill-tag-remove" onClick={onRemove}>
          <X size={12} />
        </span>
      )}
    </span>
  );
}
