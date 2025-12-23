import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { QueryInput } from '@/components/QueryInput';
import { AggregatedResult } from '@/components/AggregatedResult';
import { ModelResultCard } from '@/components/ModelResultCard';
import { SummaryTable } from '@/components/SummaryTable';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ApiKeys, ModelId, ModelResponse } from '@/lib/types';
import { queryModel } from '@/lib/llm-api';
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
  
  const [isLoading, setIsLoading] = useState(false);
  const [responses, setResponses] = useState<ModelResponse[]>([]);
  const [streamingTexts, setStreamingTexts] = useState<Record<string, string>>({});
  const [copiedAll, setCopiedAll] = useState(false);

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
        : [...prev, modelId].slice(0, 4)
    );
  };

  const handleSubmit = useCallback(async (query: string) => {
    if (selectedModels.length === 0) {
      toast.error('Please select at least one model');
      return;
    }

    setIsLoading(true);
    setResponses([]);
    setStreamingTexts({});

    // Initialize loading states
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
  const hasResults = completedResponses.length > 0;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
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

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            <QueryInput
              onSubmit={handleSubmit}
              isLoading={isLoading}
              disabled={selectedModels.length === 0}
            />

            <AnimatePresence mode="wait">
              {isLoading && !hasResults && (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <LoadingSkeleton />
                </motion.div>
              )}

              {hasResults && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <AggregatedResult responses={completedResponses} />

                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      Individual Responses
                    </h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyAll}
                      className="gap-2"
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
                    {responses.map((response) => (
                      <ModelResultCard
                        key={response.modelId}
                        response={response}
                        streamingText={streamingTexts[response.modelId]}
                      />
                    ))}
                  </div>

                  <SummaryTable responses={completedResponses} />
                </motion.div>
              )}
            </AnimatePresence>

            {!isLoading && !hasResults && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-primary/10 mb-4">
                  <Sparkles className="h-10 w-10 text-primary animate-pulse" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ready to Debate</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Select your models, configure API keys, and enter a query to start comparing AI responses.
                </p>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
