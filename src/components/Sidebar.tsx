import { motion } from 'framer-motion';
import { Trash2, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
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
      animate={{ width: isCollapsed ? 60 : 280 }}
      className="glass h-screen sticky top-0 flex flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between p-4">
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm font-medium"
          >
            <Settings className="h-4 w-4 text-primary" />
            Configuration
          </motion.div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="h-8 w-8 shrink-0"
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
          className="flex-1 overflow-y-auto px-4 pb-4 space-y-6"
        >
          <div className="space-y-4">
            <ApiKeyInput
              label="OpenAI API Key"
              value={apiKeys.openai}
              onChange={(v) => onApiKeyChange('openai', v)}
            />
            <ApiKeyInput
              label="Anthropic API Key"
              value={apiKeys.anthropic}
              onChange={(v) => onApiKeyChange('anthropic', v)}
            />
            <ApiKeyInput
              label="xAI API Key"
              value={apiKeys.xai}
              onChange={(v) => onApiKeyChange('xai', v)}
              placeholder="xai-..."
            />
          </div>

          <Separator className="bg-border/50" />

          <ModelSelector
            selectedModels={selectedModels}
            onToggle={onToggleModel}
          />

          <Separator className="bg-border/50" />

          <TemperatureSlider
            value={temperature}
            onChange={onTemperatureChange}
          />

          <Separator className="bg-border/50" />

          {/* Extended Providers Settings */}
          <SettingsDialog
            apiKeys={apiKeys}
            onApiKeyChange={onApiKeyChange}
            selectedModels={selectedModels}
            onToggleModel={onToggleModel}
          />

          <Button
            variant="destructive"
            size="sm"
            onClick={onClearKeys}
            className="w-full"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Keys
          </Button>

          <div className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg">
            <p className="font-medium mb-1">💡 Ollama Setup</p>
            <p>Run locally at localhost:11434 with CORS enabled.</p>
          </div>
        </motion.div>
      )}
    </motion.aside>
  );
}
