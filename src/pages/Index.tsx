import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Sparkles, Lightbulb, Settings2, ChevronDown, Send, Loader2, Plus } from 'lucide-react';
import { AggregatedResult } from '@/components/AggregatedResult';
import { ModelResultCard } from '@/components/ModelResultCard';
import { SummaryTable } from '@/components/SummaryTable';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ModeToggle } from '@/components/ModeToggle';
import { IdeasModelCard } from '@/components/IdeasModelCard';
import { TopIdeasTable } from '@/components/TopIdeasTable';
import { SettingsDialog } from '@/components/SettingsDialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ApiKeys, ModelId, ModelResponse, AppMode, ModelIdeasResponse, JudgeResponse, ALL_MODELS, MODELS, NEXUS_MODELS } from '@/lib/types';
import { queryModel, queryModelForIdeas, queryJudge } from '@/lib/llm-api';
import { toast } from 'sonner';
import { ApiKeyInput } from '@/components/ApiKeyInput';
import { Checkbox } from '@/components/ui/checkbox';
import { TemperatureSlider } from '@/components/TemperatureSlider';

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
  const [mode, setMode] = useLocalStorage<AppMode>('llm-debate-mode', 'debate');
  const [query, setQuery] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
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

  const handleToggleModel = (modelId: ModelId) => {
    setSelectedModels(prev =>
      prev.includes(modelId)
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId].slice(0, 6)
    );
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [query]);

  // Debate Mode Handler
  const handleDebateSubmit = useCallback(async () => {
    if (!query.trim() || selectedModels.length === 0) {
      if (selectedModels.length === 0) toast.error('Select at least one model');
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
  }, [query, selectedModels, apiKeys, temperature]);

  // Ideas Mode Handler
  const handleIdeasSubmit = useCallback(async () => {
    if (!query.trim() || selectedModels.length === 0) {
      if (selectedModels.length === 0) toast.error('Select at least one model');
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
  }, [query, selectedModels, apiKeys, temperature]);

  const handleSubmit = mode === 'debate' ? handleDebateSubmit : handleIdeasSubmit;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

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

  const hasResults = mode === 'debate' ? hasDebateResults : hasIdeasResults;

  // Group Nexus models by first tag
  const nexusGroups: Record<string, typeof NEXUS_MODELS> = {};
  NEXUS_MODELS.forEach(model => {
    const group = model.tags?.[0] || 'Other';
    if (!nexusGroups[group]) nexusGroups[group] = [];
    nexusGroups[group].push(model);
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header - minimal */}
      <header className="border-b border-border/40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <span className="font-semibold text-foreground">LLM Debate</span>
        </div>

        <div className="flex items-center gap-2">
          <ModeToggle mode={mode} onChange={setMode} />
          
          {/* Settings Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Settings2 className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4" align="end">
              <div className="space-y-4">
                <h4 className="font-medium text-sm">API Keys</h4>
                <div className="space-y-3">
                  <ApiKeyInput
                    label="OpenAI"
                    value={apiKeys.openai}
                    onChange={(v) => handleApiKeyChange('openai', v)}
                    placeholder="sk-..."
                    infoUrl="https://platform.openai.com/api-keys"
                  />
                  <ApiKeyInput
                    label="Anthropic"
                    value={apiKeys.anthropic}
                    onChange={(v) => handleApiKeyChange('anthropic', v)}
                    placeholder="sk-ant-..."
                    infoUrl="https://console.anthropic.com/settings/keys"
                  />
                  <ApiKeyInput
                    label="xAI"
                    value={apiKeys.xai}
                    onChange={(v) => handleApiKeyChange('xai', v)}
                    placeholder="xai-..."
                    infoUrl="https://console.x.ai/"
                  />
                  <ApiKeyInput
                    label="Cerebras"
                    value={apiKeys.cerebras}
                    onChange={(v) => handleApiKeyChange('cerebras', v)}
                    placeholder="csk-..."
                    infoUrl="https://cloud.cerebras.ai/"
                  />
                  <ApiKeyInput
                    label="Groq"
                    value={apiKeys.groq}
                    onChange={(v) => handleApiKeyChange('groq', v)}
                    placeholder="gsk_..."
                    infoUrl="https://console.groq.com/keys"
                  />
                  <ApiKeyInput
                    label="ModelScope"
                    value={apiKeys.modelscope}
                    onChange={(v) => handleApiKeyChange('modelscope', v)}
                    placeholder="sk-..."
                    infoUrl="https://modelscope.cn/my/myaccesstoken"
                  />
                  <ApiKeyInput
                    label="Nexus"
                    value={apiKeys.nexus}
                    onChange={(v) => handleApiKeyChange('nexus', v)}
                    placeholder="sk_..."
                    infoUrl="https://nexus.erikbjare.se/"
                  />
                </div>
                <TemperatureSlider value={temperature} onChange={setTemperature} />
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Results area - scrollable */}
        <ScrollArea className="flex-1">
          <div className="max-w-3xl mx-auto px-4 py-6">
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
                      className="space-y-6"
                    >
                      <AggregatedResult responses={completedResponses} />

                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-medium text-muted-foreground">Individual Responses</h2>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCopyAll}
                          className="gap-2 h-8 text-xs"
                        >
                          {copiedAll ? (
                            <Check className="h-3 w-3 text-success" />
                          ) : (
                            <Copy className="h-3 w-3" />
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
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-20"
                    >
                      <h2 className="text-2xl font-semibold mb-2">What would you like to compare?</h2>
                      <p className="text-muted-foreground text-sm">
                        Select models below and ask a question to compare their responses.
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
                      className="space-y-6"
                    >
                      <div className="space-y-4">
                        <h2 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <Lightbulb className="h-4 w-4" />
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
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-20"
                    >
                      <h2 className="text-2xl font-semibold mb-2">Generate Ideas</h2>
                      <p className="text-muted-foreground text-sm">
                        Ask for ideas and multiple AI models will brainstorm for you.
                      </p>
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Input area - fixed at bottom, Claude/ChatGPT style */}
        <div className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="max-w-3xl mx-auto px-4 py-4">
            {/* Model selector - horizontal pills */}
            <div className="mb-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-2 text-xs">
                    <Plus className="h-3 w-3" />
                    {selectedModels.length > 0 ? `${selectedModels.length} models` : 'Select models'}
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[500px] p-0" align="start">
                  <ScrollArea className="h-[400px]">
                    <div className="p-3">
                      {/* Primary models */}
                      <div className="mb-4">
                        <p className="text-xs font-medium text-muted-foreground mb-2 px-1">Primary</p>
                        <div className="space-y-1">
                          {MODELS.map(model => {
                            const isSelected = selectedModels.includes(model.id);
                            return (
                              <label
                                key={model.id}
                                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                                  isSelected ? 'bg-primary/10' : 'hover:bg-secondary/50'
                                }`}
                              >
                                <Checkbox 
                                  checked={isSelected} 
                                  onCheckedChange={() => handleToggleModel(model.id)}
                                />
                                <span>{model.icon}</span>
                                <span className="text-sm flex-1">{model.name}</span>
                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: model.color }} />
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Nexus models - grouped */}
                      <p className="text-xs font-medium text-muted-foreground mb-2 px-1">Nexus Models</p>
                      {Object.entries(nexusGroups).map(([group, models]) => (
                        <div key={group} className="mb-3">
                          <p className="text-xs text-muted-foreground/70 mb-1 px-1">{group}</p>
                          <div className="space-y-0.5">
                            {models.map(model => {
                              const isSelected = selectedModels.includes(model.id);
                              return (
                                <label
                                  key={model.id}
                                  className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                                    isSelected ? 'bg-primary/10' : 'hover:bg-secondary/50'
                                  }`}
                                >
                                  <Checkbox 
                                    checked={isSelected} 
                                    onCheckedChange={() => handleToggleModel(model.id)}
                                  />
                                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: model.color }} />
                                  <span className="text-sm flex-1">{model.name}</span>
                                  {model.tags?.slice(1).map(tag => (
                                    <span key={tag} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                                      {tag}
                                    </span>
                                  ))}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {/* More Providers button */}
                      <div className="border-t border-border/40 pt-3 mt-3">
                        <SettingsDialog
                          apiKeys={apiKeys}
                          onApiKeyChange={handleApiKeyChange}
                          selectedModels={selectedModels}
                          onToggleModel={handleToggleModel}
                        />
                      </div>
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>

              {/* Selected models as pills */}
              {selectedModels.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {selectedModels.map(id => {
                    const model = ALL_MODELS.find(m => m.id === id);
                    if (!model) return null;
                    return (
                      <span
                        key={id}
                        onClick={() => handleToggleModel(id)}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-secondary/50 text-xs cursor-pointer hover:bg-secondary/80 transition-colors"
                      >
                        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: model.color }} />
                        {model.name}
                        <span className="text-muted-foreground hover:text-foreground">×</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Input */}
            <div className="relative flex items-end gap-2 bg-secondary/30 rounded-2xl border border-border/50 p-3 focus-within:border-primary/50 transition-colors">
              <Textarea
                ref={textareaRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={mode === 'ideas' ? "What ideas do you need?" : "Ask something to compare..."}
                className="flex-1 min-h-[24px] max-h-[200px] bg-transparent border-none resize-none text-sm placeholder:text-muted-foreground/50 focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none p-0 shadow-none"
                rows={1}
              />
              <Button
                size="icon"
                onClick={handleSubmit}
                disabled={!query.trim() || isLoading || selectedModels.length === 0}
                className="h-8 w-8 rounded-lg shrink-0"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            
            <p className="text-[10px] text-muted-foreground/50 text-center mt-2">
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
