import { motion } from 'framer-motion';
import { MODELS, ModelId } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ModelSelectorProps {
  selectedModels: ModelId[];
  onToggle: (modelId: ModelId) => void;
}

export function ModelSelector({ selectedModels, onToggle }: ModelSelectorProps) {
  return (
    <div className="space-y-3">
      <Label className="text-xs text-muted-foreground">Select Models</Label>
      <div className="space-y-2">
        {MODELS.map((model, index) => {
          const isSelected = selectedModels.includes(model.id);
          return (
            <motion.div
              key={model.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all ${
                isSelected 
                  ? 'bg-primary/10 border border-primary/30' 
                  : 'bg-secondary/30 border border-transparent hover:bg-secondary/50'
              }`}
              onClick={() => onToggle(model.id)}
            >
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggle(model.id)}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-lg">{model.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{model.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{model.provider}</p>
              </div>
              <div 
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: model.color }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
