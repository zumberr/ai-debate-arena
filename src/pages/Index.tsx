import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Sparkles, Lightbulb, Rocket } from 'lucide-react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { QueryInput } from '@/components/QueryInput';
import { AggregatedResult } from '@/components/AggregatedResult';
import { ModelResultCard } from '@/components/ModelResultCard';
import { SummaryTable } from '@/components/SummaryTable';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ModeToggle } from '@/components/ModeToggle';
import { IdeasModelCard } from '@/components/IdeasModelCard';
import { TopIdeasTable } from '@/components/TopIdeasTable';
import { Button } from '@/components/ui/button';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ApiKeys, ModelId, ModelResponse, AppMode, ModelIdeasResponse, JudgeResponse } from '@/lib/types';
import { queryModel, queryModelForIdeas, queryJudge } from '@/lib/llm-api';
import { toast } from 'sonner';

const Index = () => {
  const [apiKeys, setApiKeys] = useLocalStorage<ApiKeys>('llm-debate-keys', {
    openai: '',
    anthropic: '',
    xai: '',
    cerebras: '',
    groq: '',
    modelscope: '',
    nexus: '',
  });
  const [selectedModels, setSelectedModels] = useLocalStorage<ModelId[]>('llm-debate-models', []);
  const [temperature, setTemperature] = useLocalStorage('llm-debate-temp', 0.7);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mode, setMode] = useLocalStorage<AppMode>('llm-debate-mode', 'debate');
  
  // Debate mode state
  const [isLoading, setIsLoading] = useState(false);
  const [responses, setResponses] = useState<ModelResponse[]>([]);
  const [streamingTexts, setStreamingTexts] = useState<Record<string, string>>({});
  const [copiedAll, setCopiedAll] = useState(false);

  // Ideas mode state
  const [ideasResponses, setIdeasResponses] = useState<ModelIdeasResponse[]>([]);
  const [judgeResponse, setJudgeResponse] = useState<JudgeResponse | null>(null);
  const [isJudging, setIsJudging] = useState(false);

  const handleApiKeyChange = (provider: keyof ApiKeys, value: string) => {
    setApiKeys(prev => ({ ...prev, [provider]: value }));
  };

  const handleClearKeys = () => {
    setApiKeys({ openai: '', anthropic: '', xai: '', cerebras: '', groq: '', modelscope: '', nexus: '' });
    toast.success('All API keys cleared');
  };

  const handleToggleModel = (modelId: ModelId) => {
    setSelectedModels(prev =>
      prev.includes(modelId)
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId].slice(0, 6)
    );
  };

  // Debate Mode Handler
  const handleDebateSubmit = useCallback(async (query: string) => {
    if (selectedModels.length === 0) {
      toast.error('Please select at least one model');
      return;
    }

    setIsLoading(true);
    setResponses([]);
    setStreamingTexts({});

    const initialResponses: ModelResponse[] = selectedModels.map(modelId => ({
      modelId,
      respuesta: '',
      puntuacion: 0,
      cambios: '',
      ideas: [],
      loading: true,
    }));
    setResponses(initialResponses);

    try {
      const promises = selectedModels.map(async (modelId) => {
        const result = await queryModel(
          modelId,
          query,
          apiKeys,
          temperature,
          (text) => {
            setStreamingTexts(prev => ({ ...prev, [modelId]: text }));
          }
        );

        setResponses(prev =>
          prev.map(r => r.modelId === modelId ? { ...result, loading: false } : r)
        );
        setStreamingTexts(prev => {
          const next = { ...prev };
          delete next[modelId];
          return next;
        });

        return result;
      });

      await Promise.allSettled(promises);
      toast.success('Debate completed!');
    } catch (error) {
      toast.error('Some models failed to respond');
    } finally {
      setIsLoading(false);
    }
  }, [selectedModels, apiKeys, temperature]);

  // Ideas Mode Handler
  const handleIdeasSubmit = useCallback(async (query: string) => {
    if (selectedModels.length === 0) {
      toast.error('Please select at least one model');
      return;
    }

    setIsLoading(true);
    setIdeasResponses([]);
    setJudgeResponse(null);
    setStreamingTexts({});

    const initialResponses: ModelIdeasResponse[] = selectedModels.map(modelId => ({
      modelId,
      modelo: modelId,
      ideas: [],
      comentarios_generales: '',
      loading: true,
    }));
    setIdeasResponses(initialResponses);

    try {
      const promises = selectedModels.map(async (modelId) => {
        const result = await queryModelForIdeas(
          modelId,
          query,
          apiKeys,
          temperature,
          (text) => {
            setStreamingTexts(prev => ({ ...prev, [modelId]: text }));
          }
        );

        setIdeasResponses(prev =>
          prev.map(r => r.modelId === modelId ? { ...result, loading: false } : r)
        );
        setStreamingTexts(prev => {
          const next = { ...prev };
          delete next[modelId];
          return next;
        });

        return result;
      });

      const results = await Promise.allSettled(promises);
      const successfulResults = results
        .filter((r): r is PromiseFulfilledResult<ModelIdeasResponse> => r.status === 'fulfilled')
        .map(r => r.value)
        .filter(r => !r.error && r.ideas.length > 0);

      toast.success('Ideas generated!');

      if (successfulResults.length > 0) {
        setIsJudging(true);
        
        const allIdeas = successfulResults.flatMap(response =>
          response.ideas.map(idea => ({
            titulo: idea.titulo,
            descripcion: idea.descripcion,
            fuente: response.modelo,
            score_modelo: idea.score_modelo,
          }))
        );

        const judgeModel = selectedModels[0];
        const judgeResult = await queryJudge(allIdeas, judgeModel, apiKeys, temperature);
        setJudgeResponse(judgeResult);
        setIsJudging(false);
        toast.success('Judge evaluation complete!');
      }
    } catch (error) {
      toast.error('Some models failed to respond');
    } finally {
      setIsLoading(false);
      setIsJudging(false);
    }
  }, [selectedModels, apiKeys, temperature]);

  const handleSubmit = mode === 'debate' ? handleDebateSubmit : handleIdeasSubmit;

  const handleCopyAll = async () => {
    const validResponses = responses.filter(r => !r.error);
    const text = validResponses
      .map(r => `### ${r.modelId} (Score: ${r.puntuacion}/10)\n${r.respuesta}`)
      .join('\n\n---\n\n');
    
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    toast.success('All responses copied');
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const completedResponses = responses.filter(r => !r.loading);
  const hasDebateResults = completedResponses.length > 0;
  
  const completedIdeasResponses = ideasResponses.filter(r => !r.loading);
  const hasIdeasResults = completedIdeasResponses.length > 0;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Animated background mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="mesh-bg absolute inset-0" />
        <motion.div 
          className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]"
          animate={{ 
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div 
          className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]"
          animate={{ 
            x: [0, -80, 0],
            y: [0, -60, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div 
          className="absolute top-[30%] right-[20%] w-[400px] h-[400px] bg-warning/5 rounded-full blur-[80px]"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <Sidebar
        apiKeys={apiKeys}
        onApiKeyChange={handleApiKeyChange}
        onClearKeys={handleClearKeys}
        selectedModels={selectedModels}
        onToggleModel={handleToggleModel}
        temperature={temperature}
        onTemperatureChange={setTemperature}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Mode Toggle */}
            <motion.div 
              className="flex justify-center"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <ModeToggle mode={mode} onChange={setMode} />
            </motion.div>

            <QueryInput
              onSubmit={handleSubmit}
              isLoading={isLoading}
              disabled={selectedModels.length === 0}
              mode={mode}
            />

            <AnimatePresence mode="wait">
              {/* DEBATE MODE RESULTS */}
              {mode === 'debate' && (
                <>
                  {isLoading && !hasDebateResults && (
                    <motion.div
                      key="skeleton"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <LoadingSkeleton />
                    </motion.div>
                  )}

                  {hasDebateResults && (
                    <motion.div
                      key="results"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                    >
                      <AggregatedResult responses={completedResponses} />

                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Sparkles className="h-4 w-4 text-primary" />
                          </div>
                          Individual Responses
                        </h2>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyAll}
                          className="gap-2 rounded-xl"
                        >
                          {copiedAll ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          Copy All
                        </Button>
                      </div>

                      <div className="space-y-4">
                        {responses.map((response, index) => (
                          <motion.div
                            key={response.modelId}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <ModelResultCard
                              response={response}
                              streamingText={streamingTexts[response.modelId]}
                            />
                          </motion.div>
                        ))}
                      </div>

                      <SummaryTable responses={completedResponses} />
                    </motion.div>
                  )}

                  {!isLoading && !hasDebateResults && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-20"
                    >
                      <motion.div 
                        className="relative inline-flex items-center justify-center h-24 w-24 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 mb-6"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary to-accent opacity-20 blur-xl" />
                        <Rocket className="h-12 w-12 text-primary relative" />
                      </motion.div>
                      <h3 className="text-2xl font-bold mb-3 gradient-text">Ready to Debate</h3>
                      <p className="text-muted-foreground max-w-md mx-auto text-base">
                        Select your models, configure API keys, and enter a query to start comparing AI responses.
                      </p>
                    </motion.div>
                  )}
                </>
              )}

              {/* IDEAS MODE RESULTS */}
              {mode === 'ideas' && (
                <>
                  {isLoading && !hasIdeasResults && (
                    <motion.div
                      key="ideas-skeleton"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <LoadingSkeleton />
                    </motion.div>
                  )}

                  {hasIdeasResults && (
                    <motion.div
                      key="ideas-results"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                    >
                      <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center">
                            <Lightbulb className="h-4 w-4 text-warning" />
                          </div>
                          Ideas by Model
                        </h2>
                        {ideasResponses.map((response, index) => (
                          <motion.div
                            key={response.modelId}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <IdeasModelCard
                              response={response}
                              streamingText={streamingTexts[response.modelId]}
                            />
                          </motion.div>
                        ))}
                      </div>

                      <TopIdeasTable
                        topIdeas={judgeResponse?.top_ideas || []}
                        hybridIdeas={judgeResponse?.ideas_hibridas || []}
                        isLoading={isJudging}
                      />
                    </motion.div>
                  )}

                  {!isLoading && !hasIdeasResults && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-20"
                    >
                      <motion.div 
                        className="relative inline-flex items-center justify-center h-24 w-24 rounded-3xl bg-gradient-to-br from-warning/20 to-primary/20 mb-6"
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-warning to-primary opacity-20 blur-xl" />
                        <Lightbulb className="h-12 w-12 text-warning relative" />
                      </motion.div>
                      <h3 className="text-2xl font-bold mb-3 gradient-text-warm">Ideas Mode</h3>
                      <p className="text-muted-foreground max-w-md mx-auto text-base">
                        Generate creative ideas from multiple AI models and let a judge rank the best ones.
                      </p>
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
