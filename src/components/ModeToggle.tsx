import { motion } from 'framer-motion';
import { MessageSquare, Lightbulb } from 'lucide-react';
import { AppMode } from '@/lib/types';

interface ModeToggleProps {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="relative flex items-center gap-1 p-1.5 glass-strong rounded-2xl">
      {/* Animated background indicator */}
      <motion.div
        layout
        className={`absolute h-[calc(100%-12px)] rounded-xl ${
          mode === 'debate' 
            ? 'bg-gradient-to-r from-primary to-primary/80' 
            : 'bg-gradient-to-r from-warning to-warning/80'
        }`}
        style={{
          width: 'calc(50% - 6px)',
          left: mode === 'debate' ? '6px' : 'calc(50%)',
        }}
        transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
      />

      <button
        onClick={() => onChange('debate')}
        className={`relative z-10 flex-1 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${
          mode === 'debate' 
            ? 'text-white' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <span className="flex items-center justify-center gap-2">
          <MessageSquare className={`h-4 w-4 ${mode === 'debate' ? 'animate-bounce-soft' : ''}`} />
          Debate
        </span>
      </button>
      
      <button
        onClick={() => onChange('ideas')}
        className={`relative z-10 flex-1 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${
          mode === 'ideas' 
            ? 'text-white' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <span className="flex items-center justify-center gap-2">
          <Lightbulb className={`h-4 w-4 ${mode === 'ideas' ? 'animate-bounce-soft' : ''}`} />
          Ideas
        </span>
      </button>
    </div>
  );
}
