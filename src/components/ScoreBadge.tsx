import { motion } from 'framer-motion';

interface ScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function ScoreBadge({ score, size = 'md', label }: ScoreBadgeProps) {
  const getScoreStyles = () => {
    if (score >= 8) return { bg: 'bg-score-high/20', text: 'text-score-high' };
    if (score >= 5) return { bg: 'bg-score-medium/20', text: 'text-score-medium' };
    return { bg: 'bg-score-low/20', text: 'text-score-low' };
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const styles = getScoreStyles();

  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`inline-flex items-center gap-1 rounded-full font-bold ${sizeClasses[size]} ${styles.bg} ${styles.text}`}
    >
      {label && <span className="text-muted-foreground font-normal mr-1">{label}:</span>}
      <span>{score}</span>
      <span className="text-muted-foreground font-normal">/10</span>
    </motion.span>
  );
}
