import { motion } from 'framer-motion';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function ScoreBadge({ score, size = 'md', label }: ScoreBadgeProps) {
  const getScoreColor = () => {
    if (score >= 8) return 'bg-score-high text-score-high';
    if (score >= 5) return 'bg-score-medium text-score-medium';
    return 'bg-score-low text-score-low';
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`inline-flex items-center gap-1 rounded-full font-bold ${sizeClasses[size]} bg-opacity-20 ${getScoreColor()}`}
    >
      {label && <span className="text-muted-foreground font-normal mr-1">{label}:</span>}
      <span>{score}</span>
      <span className="text-muted-foreground font-normal">/10</span>
    </motion.span>
  );
}
