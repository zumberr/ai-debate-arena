import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ApiKeyInput } from './ApiKeyInput';
import { Checkbox } from '@/components/ui/checkbox';
import { ApiKeys, ModelId, EXTENDED_MODELS } from '@/lib/types';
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

  const toggleProvider = (provider: string) => {
    setExpandedProviders(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const providers = [
    {
      id: 'cerebras',
      name: 'Cerebras',
      description: 'Fast inference with Llama models',
      link: 'https://cerebras.ai',
      keyField: 'cerebras' as keyof ApiKeys,
    },
    {
      id: 'groq',
      name: 'Groq',
      description: 'Ultra-fast LLM inference',
      link: 'https://groq.com',
      keyField: 'groq' as keyof ApiKeys,
    },
    {
      id: 'modelscope',
      name: 'ModelScope',
      description: 'Alibaba Qwen models',
      link: 'https://modelscope.cn',
      keyField: 'modelscope' as keyof ApiKeys,
    },
    {
      id: 'gemini-rest',
      name: 'Gemini REST',
      description: 'Free Gemini API (no key required)',
      link: 'https://gemini-rest.vercel.app',
      keyField: null,
      noKey: true,
    },
    {
      id: 'nexus',
      name: 'Nexus',
      description: 'Multi-model gateway with 30+ models',
      link: 'https://nexus.drexus.xyz',
      keyField: 'nexus' as keyof ApiKeys,
    },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
          <Settings className="h-4 w-4" />
          More Providers
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Extended API Providers
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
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
                        {EXTENDED_MODELS
                          .filter(m => {
                            if (provider.id === 'nexus') return m.provider === 'nexus';
                            if (provider.id === 'gemini-rest') return m.id === 'gemini-rest';
                            return m.provider === provider.id;
                          })
                          .map((model) => {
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
                                <span className="text-sm">{model.name}</span>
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
        </div>

        <div className="mt-4 text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg">
          <p className="font-medium mb-1">💡 Nexus API</p>
          <p>Nexus provides access to 30+ models including GPT-4, Claude, Gemini, DeepSeek, and more through a single API key.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
