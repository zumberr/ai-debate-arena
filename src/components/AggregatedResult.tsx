import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Lightbulb } from 'lucide-react';
import { ModelResponse, MODELS } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';

interface AggregatedResultProps {
  responses: ModelResponse[];
}

export function AggregatedResult({ responses }: AggregatedResultProps) {
  const validResponses = responses.filter(r => !r.error && r.puntuacion > 0);
  
  if (validResponses.length === 0) return null;

  const avgScore = validResponses.reduce((acc, r) => acc + r.puntuacion, 0) / validResponses.length;
  const topResponse = validResponses.reduce((best, r) => r.puntuacion > best.puntuacion ? r : best);
  const topModel = MODELS.find(m => m.id === topResponse.modelId);

  // Collect unique ideas from all responses
  const allIdeas = [...new Set(validResponses.flatMap(r => r.ideas))].slice(0, 5);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="space-y-4"
    >
      <Card className="glass p-6 glow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Trophy className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Respuesta Final Agregada</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <span className="text-lg">{topModel?.icon}</span>
                Top: {topModel?.name}
              </p>
            </div>
          </div>
          <ScoreBadge score={topResponse.puntuacion} size="lg" />
        </div>

        <div className="prose prose-invert prose-sm max-w-none mb-4">
          <p className="text-foreground/90 leading-relaxed">
            {topResponse.respuesta.slice(0, 500)}
            {topResponse.respuesta.length > 500 && '...'}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Average Score:</span>
            <Progress value={avgScore * 10} className="flex-1 h-2" />
            <span className="text-sm font-bold">{avgScore.toFixed(1)}/10</span>
          </div>

          {allIdeas.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="h-4 w-4 text-warning" />
                <span className="text-sm font-medium">Ideas Unificadas</span>
              </div>
              <ul className="space-y-1">
                {allIdeas.map((idea, i) => (
                  <motion.li
                    key={i}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-primary mt-1">•</span>
                    {idea}
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
