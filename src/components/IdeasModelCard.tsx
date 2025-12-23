import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Loader2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { ModelIdeasResponse, ALL_MODELS } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';

interface IdeasModelCardProps {
  response: ModelIdeasResponse;
  streamingText?: string;
}

export function IdeasModelCard({ response, streamingText }: IdeasModelCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const modelConfig = ALL_MODELS.find(m => m.id === response.modelId);

  const avgScore = response.ideas.length > 0
    ? Math.round(response.ideas.reduce((sum, idea) => sum + idea.score_modelo, 0) / response.ideas.length * 10) / 10
    : 0;

  if (response.loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{modelConfig?.icon || '🤖'}</span>
          <div className="flex-1">
            <h3 className="font-semibold">{response.modelo || modelConfig?.name}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating ideas...
            </div>
          </div>
        </div>
        {streamingText && (
          <div className="text-sm text-muted-foreground font-mono bg-secondary/30 p-3 rounded-lg max-h-32 overflow-y-auto">
            {streamingText.slice(0, 500)}...
          </div>
        )}
      </motion.div>
    );
  }

  if (response.error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl p-4 border-destructive/50"
      >
        <div className="flex items-center gap-3">
          <AlertCircle className="h-6 w-6 text-destructive" />
          <div>
            <h3 className="font-semibold">{modelConfig?.name}</h3>
            <p className="text-sm text-destructive">{response.error}</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-secondary/20 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{modelConfig?.icon || '🤖'}</span>
          <div className="text-left">
            <h3 className="font-semibold">{response.modelo || modelConfig?.name}</h3>
            <p className="text-sm text-muted-foreground">
              {response.ideas.length} ideas generated
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ScoreBadge score={avgScore} label="Avg" />
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
      </button>

      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="border-t border-border/50 p-4 space-y-3"
        >
          <ol className="space-y-3">
            {response.ideas.map((idea, index) => (
              <li key={index} className="flex gap-3">
                <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/20 text-primary text-sm flex items-center justify-center font-medium">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-sm">{idea.titulo}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                      idea.score_modelo >= 8 ? 'bg-success/20 text-success' :
                      idea.score_modelo >= 5 ? 'bg-warning/20 text-warning' :
                      'bg-destructive/20 text-destructive'
                    }`}>
                      {idea.score_modelo}/10
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{idea.descripcion}</p>
                </div>
              </li>
            ))}
          </ol>

          {response.comentarios_generales && (
            <div className="bg-secondary/30 p-3 rounded-lg text-sm">
              <p className="text-muted-foreground font-medium mb-1">💬 Comentarios del modelo:</p>
              <p className="text-foreground/80">{response.comentarios_generales}</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
