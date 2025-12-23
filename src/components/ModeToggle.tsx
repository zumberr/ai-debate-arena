import { motion } from 'framer-motion';
import { MessageSquare, Lightbulb } from 'lucide-react';
import { AppMode } from '@/lib/types';

interface ModeToggleProps {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-secondary/50 rounded-xl">
      <button
        onClick={() => onChange('debate')}
        className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          mode === 'debate' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {mode === 'debate' && (
          <motion.div
            layoutId="mode-bg"
            className="absolute inset-0 bg-primary rounded-lg"
            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
          />
        )}
        <span className="relative flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Debate Mode
        </span>
      </button>
      <button
        onClick={() => onChange('ideas')}
        className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          mode === 'ideas' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {mode === 'ideas' && (
          <motion.div
            layoutId="mode-bg"
            className="absolute inset-0 bg-primary rounded-lg"
            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
          />
        )}
        <span className="relative flex items-center gap-2">
          <Lightbulb className="h-4 w-4" />
          Ideas Mode
        </span>
      </button>
    </div>
  );
}
