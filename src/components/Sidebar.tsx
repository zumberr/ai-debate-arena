import { motion } from 'framer-motion';
import { Trash2, Settings, ChevronLeft, ChevronRight, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ApiKeyInput } from './ApiKeyInput';
import { ModelSelector } from './ModelSelector';
import { TemperatureSlider } from './TemperatureSlider';
import { SettingsDialog } from './SettingsDialog';
import { ApiKeys, ModelId } from '@/lib/types';

interface SidebarProps {
  apiKeys: ApiKeys;
  onApiKeyChange: (provider: keyof ApiKeys, value: string) => void;
  onClearKeys: () => void;
  selectedModels: ModelId[];
  onToggleModel: (modelId: ModelId) => void;
  temperature: number;
  onTemperatureChange: (value: number) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  apiKeys,
  onApiKeyChange,
  onClearKeys,
  selectedModels,
  onToggleModel,
  temperature,
  onTemperatureChange,
  isCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 300 }}
      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
      className="glass-strong h-screen sticky top-0 flex flex-col overflow-hidden border-r border-border/30"
    >
      <div className="flex items-center justify-between p-4">
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5"
          >
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <Settings className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-semibold">Configuration</span>
          </motion.div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="h-9 w-9 shrink-0 rounded-xl hover:bg-secondary/80 transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {!isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex-1 overflow-y-auto px-4 pb-4 space-y-5"
        >
          {/* API Keys Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">API Keys</h3>
            <div className="space-y-3">
              <ApiKeyInput
                label="OpenAI"
                value={apiKeys.openai}
                onChange={(v) => onApiKeyChange('openai', v)}
                placeholder="sk-..."
              />
              <ApiKeyInput
                label="Anthropic"
                value={apiKeys.anthropic}
                onChange={(v) => onApiKeyChange('anthropic', v)}
                placeholder="sk-ant-..."
              />
              <ApiKeyInput
                label="xAI"
                value={apiKeys.xai}
                onChange={(v) => onApiKeyChange('xai', v)}
                placeholder="xai-..."
              />
            </div>
          </div>

          <Separator className="bg-border/30" />

          {/* Models Section */}
          <ModelSelector
            selectedModels={selectedModels}
            onToggle={onToggleModel}
          />

          <Separator className="bg-border/30" />

          {/* Temperature */}
          <TemperatureSlider
            value={temperature}
            onChange={onTemperatureChange}
          />

          <Separator className="bg-border/30" />

          {/* Extended Providers */}
          <SettingsDialog
            apiKeys={apiKeys}
            onApiKeyChange={onApiKeyChange}
            selectedModels={selectedModels}
            onToggleModel={onToggleModel}
          />

          {/* Clear Keys Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onClearKeys}
            className="w-full rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/50 transition-colors"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Keys
          </Button>

          {/* Ollama Info */}
          <div className="rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-border/30 p-4">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Cpu className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Ollama Local</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Run at localhost:11434 with CORS enabled
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Collapsed state icons */}
      {isCollapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex flex-col items-center py-4 gap-3"
        >
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Settings className="h-4 w-4 text-primary" />
          </div>
        </motion.div>
      )}
    </motion.aside>
  );
}
