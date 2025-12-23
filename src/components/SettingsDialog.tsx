import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ChevronDown, ChevronUp, ExternalLink, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ApiKeyInput } from './ApiKeyInput';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ApiKeys, ModelId, CEREBRAS_MODELS, GROQ_MODELS, MODELSCOPE_MODELS, GEMINI_REST_MODELS, NEXUS_MODELS } from '@/lib/types';
import { Separator } from '@/components/ui/separator';

interface SettingsDialogProps {
  apiKeys: ApiKeys;
  onApiKeyChange: (provider: keyof ApiKeys, value: string) => void;
  selectedModels: ModelId[];
  onToggleModel: (modelId: ModelId) => void;
}

export function SettingsDialog({ 
  apiKeys, 
  onApiKeyChange, 
  selectedModels, 
  onToggleModel 
}: SettingsDialogProps) {
  const [expandedProviders, setExpandedProviders] = useState<Record<string, boolean>>({});
  const [nexusSearch, setNexusSearch] = useState('');

  const toggleProvider = (provider: string) => {
    setExpandedProviders(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const filteredNexusModels = NEXUS_MODELS.filter(model => 
    model.name.toLowerCase().includes(nexusSearch.toLowerCase()) ||
    model.tags?.some(tag => tag.toLowerCase().includes(nexusSearch.toLowerCase()))
  );

  const providers = [
    {
      id: 'cerebras',
      name: 'Cerebras',
      description: 'Fast inference - Llama, GLM, Qwen',
      link: 'https://cerebras.ai',
      keyField: 'cerebras' as keyof ApiKeys,
      models: CEREBRAS_MODELS,
    },
    {
      id: 'groq',
      name: 'Groq',
      description: 'Ultra-fast - Mixtral, Kimi, GPT-OSS',
      link: 'https://groq.com',
      keyField: 'groq' as keyof ApiKeys,
      models: GROQ_MODELS,
    },
    {
      id: 'modelscope',
      name: 'ModelScope',
      description: 'Alibaba - Qwen, MiMo',
      link: 'https://modelscope.cn',
      keyField: 'modelscope' as keyof ApiKeys,
      models: MODELSCOPE_MODELS,
    },
    {
      id: 'gemini-rest',
      name: 'Gemini REST',
      description: 'Free Gemini API (no key required)',
      link: 'https://gemini-rest.vercel.app',
      keyField: null,
      noKey: true,
      models: GEMINI_REST_MODELS,
    },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground w-full justify-start">
          <Settings className="h-4 w-4" />
          More Providers
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Extended API Providers
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {/* Standard providers */}
            {providers.map((provider) => (
              <div key={provider.id} className="border border-border/50 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleProvider(provider.id)}
                  className="w-full flex items-center justify-between p-3 hover:bg-secondary/30 transition-colors"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{provider.name}</span>
                      {provider.noKey && (
                        <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">
                          No API Key
                        </span>
                      )}
                      <span className="text-xs bg-secondary px-2 py-0.5 rounded-full text-muted-foreground">
                        {provider.models.length} models
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{provider.description}</p>
                  </div>
                  {expandedProviders[provider.id] ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                <AnimatePresence>
                  {expandedProviders[provider.id] && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-3 pt-0 space-y-3">
                        <a
                          href={provider.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          Get API Key <ExternalLink className="h-3 w-3" />
                        </a>

                        {provider.keyField && (
                          <ApiKeyInput
                            label={`${provider.name} API Key`}
                            value={apiKeys[provider.keyField]}
                            onChange={(v) => onApiKeyChange(provider.keyField!, v)}
                            placeholder={`Enter ${provider.name} key...`}
                          />
                        )}

                        <Separator className="bg-border/30" />

                        <div className="space-y-2">
                          <p className="text-xs text-muted-foreground">Available Models:</p>
                          {provider.models.map((model) => {
                            const isSelected = selectedModels.includes(model.id);
                            return (
                              <div
                                key={model.id}
                                onClick={() => onToggleModel(model.id)}
                                className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-primary/10 border border-primary/30'
                                    : 'bg-secondary/20 border border-transparent hover:bg-secondary/40'
                                }`}
                              >
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() => onToggleModel(model.id)}
                                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                />
                                <span>{model.icon}</span>
                                <span className="text-sm flex-1">{model.name}</span>
                                {model.apiModel && (
                                  <span className="text-xs text-muted-foreground font-mono truncate max-w-[120px]">
                                    {model.apiModel}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            {/* Nexus - Special with search */}
            <div className="border border-border/50 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleProvider('nexus')}
                className="w-full flex items-center justify-between p-3 hover:bg-secondary/30 transition-colors"
              >
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Nexus</span>
                    <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">
                      {NEXUS_MODELS.length} models
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Multi-model gateway - GPT, Claude, Gemini, DeepSeek, Llama & more</p>
                </div>
                {expandedProviders['nexus'] ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              <AnimatePresence>
                {expandedProviders['nexus'] && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3 pt-0 space-y-3">
                      <a
                        href="https://nexus.drexus.xyz"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        Get API Key <ExternalLink className="h-3 w-3" />
                      </a>

                      <ApiKeyInput
                        label="Nexus API Key"
                        value={apiKeys.nexus}
                        onChange={(v) => onApiKeyChange('nexus', v)}
                        placeholder="sk_..."
                      />

                      <Separator className="bg-border/30" />

                      {/* Search box for Nexus models */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search models... (e.g. Claude, GPT, Vision, Code)"
                          value={nexusSearch}
                          onChange={(e) => setNexusSearch(e.target.value)}
                          className="pl-9 bg-secondary/30"
                        />
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {filteredNexusModels.length} models found
                        {selectedModels.filter(id => id.startsWith('nexus-')).length > 0 && (
                          <span className="text-primary ml-2">
                            ({selectedModels.filter(id => id.startsWith('nexus-')).length} selected)
                          </span>
                        )}
                      </div>

                      <ScrollArea className="h-[300px]">
                        <div className="space-y-2 pr-3">
                          {filteredNexusModels.map((model) => {
                            const isSelected = selectedModels.includes(model.id);
                            return (
                              <div
                                key={model.id}
                                onClick={() => onToggleModel(model.id)}
                                className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-primary/10 border border-primary/30'
                                    : 'bg-secondary/20 border border-transparent hover:bg-secondary/40'
                                }`}
                              >
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() => onToggleModel(model.id)}
                                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                />
                                <div 
                                  className="h-2 w-2 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: model.color }}
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{model.name}</p>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    {model.tags?.map(tag => (
                                      <span 
                                        key={tag} 
                                        className="text-[10px] bg-secondary/50 px-1.5 py-0.5 rounded text-muted-foreground"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </ScrollArea>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ScrollArea>

        <div className="mt-4 text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg">
          <p className="font-medium mb-1">💡 Tip</p>
          <p>You can select up to 6 models. Selected models will be available in the main model selector.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
