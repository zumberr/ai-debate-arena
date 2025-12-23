import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw, Lightbulb, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ModelResponse, MODELS } from '@/lib/types';
import { ScoreBadge } from './ScoreBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface ModelResultCardProps {
  response: ModelResponse;
  streamingText?: string;
}

export function ModelResultCard({ response, streamingText }: ModelResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);
  
  const model = MODELS.find(m => m.id === response.modelId);
  const displayText = streamingText || response.respuesta;
  const isStreaming = !!streamingText && response.loading;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayText);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreBorderColor = () => {
    if (response.error) return 'border-destructive/50';
    if (response.puntuacion >= 8) return 'border-score-high/30';
    if (response.puntuacion >= 5) return 'border-score-medium/30';
    return 'border-score-low/30';
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      layout
    >
      <Card className={`glass overflow-hidden border-2 ${getScoreBorderColor()}`}>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-4 flex items-center justify-between hover:bg-secondary/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{model?.icon}</span>
            <div className="text-left">
              <h3 className="font-semibold flex items-center gap-2">
                {model?.name}
                {response.loading && (
                  <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                )}
              </h3>
              <p className="text-xs text-muted-foreground capitalize">
                {model?.provider}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!response.error && !response.loading && (
              <ScoreBadge score={response.puntuacion} />
            )}
            {response.error && (
              <span className="text-xs text-destructive bg-destructive/20 px-2 py-1 rounded">
                Error
              </span>
            )}
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </div>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-4">
                {response.error ? (
                  <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
                    <p className="text-sm text-destructive">{response.error}</p>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <div className={`prose prose-invert prose-sm max-w-none bg-secondary/30 p-4 rounded-lg ${isStreaming ? 'typewriter' : ''}`}>
                        <ReactMarkdown>
                          {displayText || 'Waiting for response...'}
                        </ReactMarkdown>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleCopy}
                        className="absolute top-2 right-2 h-8 w-8"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-success" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {response.cambios && !response.loading && (
                      <div className="bg-warning/10 border border-warning/30 p-3 rounded-lg">
                        <p className="text-xs font-medium text-warning mb-1">Cambios sugeridos:</p>
                        <p className="text-sm text-foreground/80">{response.cambios}</p>
                      </div>
                    )}

                    {response.ideas.length > 0 && !response.loading && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">Ideas</span>
                        </div>
                        <ul className="space-y-1 ml-6">
                          {response.ideas.map((idea, i) => (
                            <motion.li
                              key={i}
                              initial={{ x: -10, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: i * 0.05 }}
                              className="text-sm text-muted-foreground list-disc"
                            >
                              {idea}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
