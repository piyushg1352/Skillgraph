interface MatchIndicatorProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
}

export default function MatchIndicator({ percentage, size = 100, strokeWidth = 8 }: MatchIndicatorProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedPct = Math.min(100, Math.max(0, percentage));
  const offset = circumference - (normalizedPct / 100) * circumference;

  const getColor = (pct: number) => {
    if (pct >= 70) return 'var(--accent-green)';
    if (pct >= 40) return 'var(--accent-orange)';
    return 'var(--accent-red)';
  };

  return (
    <div className="match-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          className="match-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="match-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={getColor(normalizedPct)}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="match-ring-text" style={{ color: getColor(normalizedPct) }}>
        {Math.round(normalizedPct)}%
      </div>
    </div>
  );
}
