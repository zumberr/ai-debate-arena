import { motion } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass sticky top-0 z-50 px-6 py-4"
    >
      <div className="flex items-center gap-3">
        <motion.div 
          className="relative"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full" />
          <Brain className="relative h-8 w-8 text-primary" />
        </motion.div>
        
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight">
            <span className="gradient-text">LLM Debate Tool</span>
          </h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Ensemble AI Comparison
          </p>
        </div>
      </div>
    </motion.header>
  );
}
