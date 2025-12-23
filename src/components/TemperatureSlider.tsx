import { motion } from 'framer-motion';
import { Thermometer } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

interface TemperatureSliderProps {
  value: number;
  onChange: (value: number) => void;
}

export function TemperatureSlider({ value, onChange }: TemperatureSliderProps) {
  const getTemperatureColor = () => {
    if (value <= 0.3) return 'text-blue-400';
    if (value <= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getTemperatureLabel = () => {
    if (value <= 0.3) return 'Precise';
    if (value <= 0.6) return 'Balanced';
    return 'Creative';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Thermometer className="h-3 w-3" />
          Temperature
        </Label>
        <motion.span 
          key={value}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={`text-sm font-mono font-bold ${getTemperatureColor()}`}
        >
          {value.toFixed(1)}
        </motion.span>
      </div>
      
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={0.1}
        max={1.0}
        step={0.1}
        className="w-full"
      />
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-blue-400">0.1</span>
        <motion.span 
          key={getTemperatureLabel()}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`font-medium ${getTemperatureColor()}`}
        >
          {getTemperatureLabel()}
        </motion.span>
        <span className="text-red-400">1.0</span>
      </div>
    </div>
  );
}
