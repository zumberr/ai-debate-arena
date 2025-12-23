import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Copy, Check, Trophy, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TopIdea, HybridIdea } from '@/lib/types';
import { toast } from 'sonner';

interface TopIdeasTableProps {
  topIdeas: TopIdea[];
  hybridIdeas: HybridIdea[];
  isLoading?: boolean;
}

export function TopIdeasTable({ topIdeas, hybridIdeas, isLoading }: TopIdeasTableProps) {
  const [sortBy, setSortBy] = useState<'score_juez' | 'score_modelo'>('score_juez');
  const [sortAsc, setSortAsc] = useState(false);
  const [copied, setCopied] = useState(false);

  const sortedIdeas = [...topIdeas].sort((a, b) => {
    const diff = sortAsc ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy];
    return diff;
  });

  const handleSort = (field: 'score_juez' | 'score_modelo') => {
    if (sortBy === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(field);
      setSortAsc(false);
    }
  };

  const handleCopyTop10 = async () => {
    const markdown = sortedIdeas
      .slice(0, 10)
      .map((idea, i) => 
        `### ${i + 1}. ${idea.titulo}\n\n${idea.descripcion}\n\n- **Fuente:** ${idea.fuente}\n- **Score Modelo:** ${idea.score_modelo}/10\n- **Score Juez:** ${idea.score_juez}/10\n- **Motivo:** ${idea.motivo}`
      )
      .join('\n\n---\n\n');

    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    toast.success('Top 10 ideas copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <Trophy className="h-6 w-6 text-warning animate-pulse" />
          <div>
            <h2 className="text-lg font-semibold">Top Ideas (Judge)</h2>
            <p className="text-sm text-muted-foreground">Analyzing and ranking ideas...</p>
          </div>
        </div>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-secondary/50 rounded-lg animate-pulse" />
          ))}
        </div>
      </motion.div>
    );
  }

  if (topIdeas.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="glass rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-warning" />
            <div>
              <h2 className="text-lg font-semibold">Top Ideas (Judge)</h2>
              <p className="text-sm text-muted-foreground">{topIdeas.length} best ideas ranked</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyTop10}
            className="gap-2"
          >
            {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
            Copy Top 10
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-12 text-center">Rank</TableHead>
                <TableHead>Título</TableHead>
                <TableHead className="hidden md:table-cell">Fuente</TableHead>
                <TableHead 
                  className="cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('score_modelo')}
                >
                  <div className="flex items-center gap-1">
                    Score Modelo
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleSort('score_juez')}
                >
                  <div className="flex items-center gap-1">
                    Score Juez
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedIdeas.map((idea, index) => (
                <TableRow 
                  key={index} 
                  className="border-border/30 hover:bg-secondary/30 group"
                >
                  <TableCell className="text-center">
                    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium ${
                      index === 0 ? 'bg-warning/20 text-warning' :
                      index === 1 ? 'bg-muted text-muted-foreground' :
                      index === 2 ? 'bg-warning/10 text-warning/80' :
                      'bg-secondary text-muted-foreground'
                    }`}>
                      {index + 1}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{idea.titulo}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2 hidden group-hover:block mt-1">
                        {idea.descripcion}
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-1 italic">
                        {idea.motivo}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-xs bg-secondary/50 px-2 py-1 rounded-full">
                      {idea.fuente}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-medium ${
                      idea.score_modelo >= 8 ? 'text-success' :
                      idea.score_modelo >= 5 ? 'text-warning' :
                      'text-destructive'
                    }`}>
                      {idea.score_modelo}/10
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-bold ${
                      idea.score_juez >= 8 ? 'text-success' :
                      idea.score_juez >= 5 ? 'text-warning' :
                      'text-destructive'
                    }`}>
                      {idea.score_juez}/10
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {hybridIdeas.length > 0 && (
        <div className="glass rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-accent" />
            <div>
              <h2 className="text-lg font-semibold">Hybrid Ideas</h2>
              <p className="text-sm text-muted-foreground">Creative combinations generated by the judge</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {hybridIdeas.map((idea, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-lg bg-gradient-to-br from-accent/10 to-primary/10 border border-accent/20"
              >
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <span className="h-5 w-5 rounded-full bg-accent/20 text-accent text-xs flex items-center justify-center">
                    ✨
                  </span>
                  {idea.titulo}
                </h4>
                <p className="text-sm text-muted-foreground mt-2">{idea.descripcion}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
