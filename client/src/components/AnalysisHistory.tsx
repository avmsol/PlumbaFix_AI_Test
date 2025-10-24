import { Card } from "@/components/ui/card";
import { History, Camera } from "lucide-react";
import type { Analysis } from "@shared/schema";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

interface AnalysisHistoryProps {
  history: Analysis[];
  onSelectAnalysis: (analysis: Analysis) => void;
  onNewAnalysis: () => void;
}

export function AnalysisHistory({ history, onSelectAnalysis, onNewAnalysis }: AnalysisHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <History className="w-6 h-6 text-primary" data-testid="icon-history" />
          <h2 className="text-xl font-semibold" data-testid="heading-history">Analysis History</h2>
        </div>
        
        <Card className="p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
            <History className="w-8 h-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-medium" data-testid="text-empty-history">
              No Analysis History Yet
            </h3>
            <p className="text-sm text-muted-foreground">
              Your analyzed plumbing issues will appear here for quick reference
            </p>
          </div>
          <Button onClick={onNewAnalysis} className="mt-4 min-h-10" data-testid="button-start-analyzing">
            <Camera className="w-4 h-4 mr-2" />
            Start Analyzing
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-6 h-6 text-primary" data-testid="icon-history" />
          <h2 className="text-xl font-semibold" data-testid="heading-history">Analysis History</h2>
        </div>
        <span className="text-sm text-muted-foreground" data-testid="text-history-count">
          {history.length} {history.length === 1 ? "analysis" : "analyses"}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {history.map((analysis) => (
          <Card
            key={analysis.id}
            className="overflow-hidden cursor-pointer hover-elevate active-elevate-2 group"
            onClick={() => onSelectAnalysis(analysis)}
            data-testid={`card-history-${analysis.id}`}
          >
            <div className="aspect-square relative">
              <img
                src={analysis.imageData}
                alt={analysis.issueTitle}
                className="w-full h-full object-cover"
                data-testid={`img-history-${analysis.id}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                <p className="text-xs font-medium line-clamp-2 mb-1" data-testid={`text-history-title-${analysis.id}`}>
                  {analysis.issueTitle}
                </p>
                <p className="text-xs opacity-90" data-testid={`text-history-date-${analysis.id}`}>
                  {format(new Date(analysis.timestamp), "MMM d, yyyy")}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
