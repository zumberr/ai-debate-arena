import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  disabled: boolean;
}

export function QueryInput({ onSubmit, isLoading, disabled }: QueryInputProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = () => {
    if (query.trim() && !isLoading && !disabled) {
      onSubmit(query.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="space-y-4"
    >
      <div className="relative">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ingresa tu query... Ejemplo: Explica quantum computing simple"
          className="min-h-[140px] bg-card/50 border-border/50 resize-none text-base placeholder:text-muted-foreground/50 pr-4"
          disabled={isLoading}
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
          ⌘/Ctrl + Enter to submit
        </div>
      </div>

      <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
        <Button
          onClick={handleSubmit}
          disabled={!query.trim() || isLoading || disabled}
          size="lg"
          className="w-full h-14 text-lg font-bold relative overflow-hidden group"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_100%]"
            animate={{ backgroundPosition: isLoading ? ['0%', '100%'] : '0%' }}
            transition={{ duration: 1.5, repeat: isLoading ? Infinity : 0, ease: 'linear' }}
          />
          <span className="relative flex items-center gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Debating...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 group-hover:animate-pulse" />
                ¡Lanzar Debate!
                <Send className="h-4 w-4 ml-1" />
              </>
            )}
          </span>
        </Button>
      </motion.div>

      {disabled && (
        <p className="text-center text-sm text-destructive">
          Select at least one model to start the debate
        </p>
      )}
    </motion.div>
  );
}
