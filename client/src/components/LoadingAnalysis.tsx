import { Card } from "@/components/ui/card";
import { Loader2, Sparkles } from "lucide-react";

export function LoadingAnalysis() {
  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-6">
      <Card className="p-8 max-w-sm w-full text-center space-y-6 shadow-xl">
        <div className="relative">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <Loader2 className="w-8 h-8 text-primary animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" data-testid="icon-loading" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Analyzing Your Plumbing Issue</h2>
          <p className="text-sm text-muted-foreground">
            AI is examining the image and identifying the problem...
          </p>
        </div>

        <div className="space-y-2 pt-4">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full animate-pulse w-3/4" />
          </div>
          <p className="text-xs text-muted-foreground">This may take a few moments</p>
        </div>
      </Card>
    </div>
  );
}
