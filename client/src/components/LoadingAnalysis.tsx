import { Card } from "@/components/ui/card";
import { Loader2, Sparkles, Lightbulb } from "lucide-react";
import { useState, useEffect } from "react";

const PLUMBING_TIPS = [
  "Replace rubber washers in faucets every 3-5 years to prevent leaks and extend faucet life.",
  "Flush your water heater annually to remove sediment buildup and improve efficiency by 20%.",
  "Check toilet flappers yearly - a worn flapper can waste up to 200 gallons of water per day.",
  "Insulate exposed pipes in winter to prevent freezing and extend pipe life by 15+ years.",
  "Clean aerators on faucets every 6 months to maintain water pressure and prevent mineral buildup.",
  "Test your water pressure - keeping it between 40-60 PSI prevents premature wear on fixtures.",
  "Replace flexible supply lines every 5 years - they're often the first component to fail.",
  "Use drain strainers to prevent clogs and protect your plumbing from costly repairs.",
  "Schedule professional inspections every 2 years to catch small issues before they become expensive.",
  "Avoid chemical drain cleaners - they can corrode pipes and reduce their lifespan by years.",
];

interface LoadingAnalysisProps {
  isComplete?: boolean;
}

export function LoadingAnalysis({ isComplete = false }: LoadingAnalysisProps) {
  const [progress, setProgress] = useState(0);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  // Animate progress from 0 to 92% (leave room for completion jump)
  useEffect(() => {
    if (isComplete) {
      // Jump to 100% when complete
      setProgress(100);
      return;
    }

    const duration = 10000; // 10 seconds to reach 92%
    const steps = 100;
    const targetProgress = 92;
    const increment = targetProgress / steps;
    const interval = duration / steps;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= targetProgress) {
          clearInterval(timer);
          return targetProgress;
        }
        return Math.min(prev + increment, targetProgress);
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isComplete]);

  // Rotate tips every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % PLUMBING_TIPS.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-6">
      <Card className="p-8 max-w-md w-full text-center space-y-6 shadow-xl">
        <div className="relative">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <Loader2 className="w-8 h-8 text-primary animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" data-testid="icon-loading" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold">
            {isComplete ? "Analysis Complete!" : "Analyzing Your Plumbing Issue"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isComplete 
              ? "Processing results..." 
              : "AI is examining the image and identifying the problem..."}
          </p>
        </div>

        {/* Progress Bar with Percentage */}
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Analysis Progress</span>
            <span className="font-semibold text-primary" data-testid="text-progress">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className={`h-full bg-primary rounded-full transition-all ${
                isComplete ? 'duration-500' : 'duration-300'
              } ease-out`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Rotating Plumbing Tips */}
        <div className="pt-4 space-y-3 border-t">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-primary">
            <Lightbulb className="w-4 h-4" />
            <span>Plumbing Tip</span>
          </div>
          <div 
            className="min-h-[60px] flex items-center justify-center"
            data-testid="text-plumbing-tip"
          >
            <p 
              key={currentTipIndex}
              className="text-xs text-muted-foreground leading-relaxed animate-in fade-in-0 slide-in-from-bottom-2 duration-500"
            >
              {PLUMBING_TIPS[currentTipIndex]}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
