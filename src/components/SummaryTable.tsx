import { motion } from 'framer-motion';
import { Copy, ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import { useState } from 'react';
import { ModelResponse, ALL_MODELS } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

interface SummaryTableProps {
  responses: ModelResponse[];
}

export function SummaryTable({ responses }: SummaryTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [votes, setVotes] = useState<Record<string, 'up' | 'down' | null>>({});

  const validResponses = responses.filter(r => !r.error);

  const handleCopy = async (modelId: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(modelId);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleVote = (modelId: string, vote: 'up' | 'down') => {
    setVotes(prev => ({
      ...prev,
      [modelId]: prev[modelId] === vote ? null : vote,
    }));
    toast.success(vote === 'up' ? '👍 Upvoted!' : '👎 Downvoted');
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-score-high';
    if (score >= 5) return 'text-score-medium';
    return 'text-score-low';
  };

  if (validResponses.length === 0) return null;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <Card className="glass overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h3 className="font-semibold">Summary Comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground">Model</TableHead>
                <TableHead className="text-muted-foreground text-center">Score</TableHead>
                <TableHead className="text-muted-foreground text-center">Length</TableHead>
                <TableHead className="text-muted-foreground text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {validResponses.map((response) => {
                const model = ALL_MODELS.find(m => m.id === response.modelId);
                return (
                  <TableRow key={response.modelId} className="border-border/50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{model?.icon}</span>
                        <span className="font-medium">{model?.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`font-bold ${getScoreColor(response.puntuacion)}`}>
                        {response.puntuacion}/10
                      </span>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {response.respuesta.length} chars
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleCopy(response.modelId, response.respuesta)}
                        >
                          {copiedId === response.modelId ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 ${votes[response.modelId] === 'up' ? 'text-success bg-success/20' : ''}`}
                          onClick={() => handleVote(response.modelId, 'up')}
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-8 w-8 ${votes[response.modelId] === 'down' ? 'text-destructive bg-destructive/20' : ''}`}
                          onClick={() => handleVote(response.modelId, 'down')}
                        >
                          <ThumbsDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </motion.div>
  );
}
