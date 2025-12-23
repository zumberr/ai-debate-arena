import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';

export function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Card className="glass p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <motion.div
              className="h-12 w-12 rounded-xl bg-secondary animate-pulse"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <div className="space-y-2 flex-1">
              <div className="h-5 w-48 bg-secondary rounded animate-shimmer bg-shimmer bg-[length:200%_100%]" />
              <div className="h-3 w-32 bg-secondary/70 rounded" />
            </div>
          </div>
          
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="h-4 bg-secondary/50 rounded animate-shimmer bg-shimmer bg-[length:200%_100%]"
                style={{ width: `${100 - i * 15}%` }}
              />
            ))}
          </div>
        </div>
      </Card>

      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + i * 0.1 }}
        >
          <Card className="glass p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-secondary animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-32 bg-secondary rounded" />
                <div className="h-3 w-20 bg-secondary/70 rounded" />
              </div>
              <div className="h-6 w-16 bg-secondary rounded-full" />
            </div>
            <div className="space-y-2">
              {[...Array(3)].map((_, j) => (
                <div
                  key={j}
                  className="h-3 bg-secondary/40 rounded animate-shimmer bg-shimmer bg-[length:200%_100%]"
                  style={{ width: `${90 - j * 20}%`, animationDelay: `${j * 0.2}s` }}
                />
              ))}
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
