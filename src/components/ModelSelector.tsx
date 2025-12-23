import { motion } from 'framer-motion';
import { MODELS, ModelId } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';

interface ModelSelectorProps {
  selectedModels: ModelId[];
  onToggle: (modelId: ModelId) => void;
}

export function ModelSelector({ selectedModels, onToggle }: ModelSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
        Select Models
        {selectedModels.length > 0 && (
          <span className="ml-2 text-primary">({selectedModels.length})</span>
        )}
      </h3>
      <div className="space-y-2">
        {MODELS.map((model, index) => {
          const isSelected = selectedModels.includes(model.id);
          return (
            <motion.div
              key={model.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ x: 4 }}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                isSelected 
                  ? 'bg-gradient-to-r from-primary/15 to-accent/10 border border-primary/30 shadow-sm shadow-primary/10' 
                  : 'bg-secondary/30 border border-transparent hover:bg-secondary/50 hover:border-border/50'
              }`}
              onClick={() => onToggle(model.id)}
            >
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => onToggle(model.id)}
                className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-xl">{model.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{model.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{model.provider}</p>
              </div>
              <div 
                className={`h-2.5 w-2.5 rounded-full transition-transform duration-200 ${isSelected ? 'scale-110' : 'scale-100'}`}
                style={{ 
                  backgroundColor: model.color,
                  boxShadow: isSelected ? `0 0 8px ${model.color}` : 'none'
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
