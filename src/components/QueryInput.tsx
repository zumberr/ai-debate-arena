import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, Send, Lightbulb, Wand2 } from 'lucide-react';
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
  const [isFocused, setIsFocused] = useState(false);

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
    ? "💡 Dame ideas para minijuegos de Discord adictivos..."
    : "🔮 Explica quantum computing de forma simple...";

  const buttonText = mode === 'ideas' ? 'Generar Ideas' : '¡Lanzar Debate!';
  const loadingText = mode === 'ideas' ? 'Generando...' : 'Debatiendo...';
  const Icon = mode === 'ideas' ? Lightbulb : Sparkles;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="space-y-4"
    >
      <div className={`relative rounded-2xl transition-all duration-300 ${
        isFocused ? 'ring-2 ring-primary/50 shadow-lg shadow-primary/10' : ''
      }`}>
        {/* Gradient border effect */}
        <div className="absolute -inset-[1px] bg-gradient-to-r from-primary/50 via-accent/50 to-primary/50 rounded-2xl opacity-0 transition-opacity duration-300 group-focus-within:opacity-100" 
          style={{ opacity: isFocused ? 1 : 0 }}
        />
        
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="relative min-h-[160px] bg-card/80 backdrop-blur-xl border-border/50 rounded-2xl resize-none text-base placeholder:text-muted-foreground/40 pr-4 focus:border-primary/50 transition-all duration-300"
          disabled={isLoading}
        />
        
        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-secondary/80 text-xs text-muted-foreground border border-border/50">
            <span>⌘</span>
            <span>+</span>
            <span>↵</span>
          </kbd>
        </div>
      </div>

      <motion.div 
        whileHover={{ scale: 1.01 }} 
        whileTap={{ scale: 0.99 }}
      >
        <Button
          onClick={handleSubmit}
          disabled={!query.trim() || isLoading || disabled}
          size="lg"
          className="w-full h-16 text-lg font-bold relative overflow-hidden group rounded-2xl border-0"
        >
          {/* Animated gradient background */}
          <motion.div
            className={`absolute inset-0 bg-gradient-to-r ${
              mode === 'ideas' 
                ? 'from-warning via-primary to-warning' 
                : 'from-primary via-accent to-primary'
            } bg-[length:200%_100%]`}
            animate={{ 
              backgroundPosition: isLoading ? ['0%', '200%'] : ['0%', '100%', '0%'],
            }}
            transition={{ 
              duration: isLoading ? 1 : 4, 
              repeat: Infinity, 
              ease: 'linear' 
            }}
          />
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer" />
          </div>
          
          <span className="relative flex items-center gap-3 text-white">
            {isLoading ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" />
                {loadingText}
              </>
            ) : (
              <>
                <Icon className="h-6 w-6 group-hover:animate-wiggle" />
                {buttonText}
                <Send className="h-5 w-5 ml-1 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </span>
        </Button>
      </motion.div>

      {disabled && (
        <motion.p 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm text-warning flex items-center justify-center gap-2"
        >
          <Wand2 className="h-4 w-4" />
          Selecciona al menos un modelo para comenzar
        </motion.p>
      )}
    </motion.div>
  );
}
