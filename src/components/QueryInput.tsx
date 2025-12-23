import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, Send, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AppMode } from '@/lib/types';

interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
  disabled: boolean;
  mode?: AppMode;
}

export function QueryInput({ onSubmit, isLoading, disabled, mode = 'debate' }: QueryInputProps) {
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

  const placeholder = mode === 'ideas' 
    ? "Ejemplo: Dame ideas para minijuegos de Discord adictivos"
    : "Ingresa tu query... Ejemplo: Explica quantum computing simple";

  const buttonText = mode === 'ideas' ? 'Generar Ideas' : '¡Lanzar Debate!';
  const loadingText = mode === 'ideas' ? 'Generating...' : 'Debating...';
  const Icon = mode === 'ideas' ? Lightbulb : Sparkles;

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
          placeholder={placeholder}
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
            className={`absolute inset-0 bg-gradient-to-r ${
              mode === 'ideas' 
                ? 'from-warning via-accent to-warning' 
                : 'from-primary via-accent to-primary'
            } bg-[length:200%_100%]`}
            animate={{ backgroundPosition: isLoading ? ['0%', '100%'] : '0%' }}
            transition={{ duration: 1.5, repeat: isLoading ? Infinity : 0, ease: 'linear' }}
          />
          <span className="relative flex items-center gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {loadingText}
              </>
            ) : (
              <>
                <Icon className="h-5 w-5 group-hover:animate-pulse" />
                {buttonText}
                <Send className="h-4 w-4 ml-1" />
              </>
            )}
          </span>
        </Button>
      </motion.div>

      {disabled && (
        <p className="text-center text-sm text-destructive">
          Select at least one model to start
        </p>
      )}
    </motion.div>
  );
}
