import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CameraCapture } from "@/components/CameraCapture";
import { AnalysisResults } from "@/components/AnalysisResults";
import { AnalysisHistory } from "@/components/AnalysisHistory";
import { LoadingAnalysis } from "@/components/LoadingAnalysis";
import { Camera, History as HistoryIcon, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Analysis, AnalysisResponse } from "@shared/schema";

type ViewMode = "capture" | "results" | "history";

export default function Home() {
  const { logout } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("capture");
  const [currentAnalysis, setCurrentAnalysis] = useState<{
    response: AnalysisResponse;
    imageData: string;
  } | null>(null);
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const { toast } = useToast();

  const { data: history = [], isLoading: isLoadingHistory } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  const analyzeMutation = useMutation({
    mutationFn: async (imageData: string) => {
      setIsAnalysisComplete(false);
      const res = await apiRequest("POST", "/api/analyze", { imageData });
      const savedAnalysis = await res.json() as Analysis;
      
      // Convert saved Analysis to the format expected by AnalysisResults
      return {
        response: {
          issueTitle: savedAnalysis.issueTitle,
          description: savedAnalysis.description,
          severity: savedAnalysis.severity as "low" | "medium" | "high" | "critical",
          confidence: savedAnalysis.confidence as "low" | "medium" | "high",
          parts: Array.isArray(savedAnalysis.parts) ? savedAnalysis.parts : JSON.parse(savedAnalysis.parts as string),
          tools: Array.isArray(savedAnalysis.tools) ? savedAnalysis.tools : JSON.parse(savedAnalysis.tools as string),
          repairSteps: Array.isArray(savedAnalysis.repairSteps) ? savedAnalysis.repairSteps : (savedAnalysis.repairSteps ? JSON.parse(savedAnalysis.repairSteps as string) : []),
        },
        imageData: savedAnalysis.imageData,
      };
    },
    onSuccess: (data) => {
      setIsAnalysisComplete(true);
      // Small delay to show 100% completion before transitioning
      setTimeout(() => {
        setCurrentAnalysis(data);
        setViewMode("results");
        queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
        toast({
          title: "Analysis Complete",
          description: "Your plumbing issue has been successfully analyzed.",
        });
      }, 800);
    },
    onError: (error: Error) => {
      setIsAnalysisComplete(false);
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze the image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImageCapture = (imageData: string) => {
    analyzeMutation.mutate(imageData);
  };

  const handleNewAnalysis = () => {
    setCurrentAnalysis(null);
    setViewMode("capture");
  };

  const handleSelectHistoryItem = (analysis: Analysis) => {
    try {
      // Safely parse the stored JSON strings back to objects
      const parts = typeof analysis.parts === 'string' 
        ? JSON.parse(analysis.parts) 
        : Array.isArray(analysis.parts) ? analysis.parts : [];
      const tools = typeof analysis.tools === 'string' 
        ? JSON.parse(analysis.tools) 
        : Array.isArray(analysis.tools) ? analysis.tools : [];
      const repairSteps = typeof analysis.repairSteps === 'string' 
        ? JSON.parse(analysis.repairSteps) 
        : Array.isArray(analysis.repairSteps) ? analysis.repairSteps : [];
      
      setCurrentAnalysis({
        response: {
          issueTitle: analysis.issueTitle,
          description: analysis.description,
          severity: analysis.severity as "low" | "medium" | "high" | "critical",
          confidence: analysis.confidence as "low" | "medium" | "high",
          parts,
          tools,
          repairSteps,
        },
        imageData: analysis.imageData,
      });
      setViewMode("results");
    } catch (error) {
      console.error("Failed to parse analysis data:", error);
      toast({
        title: "Error Loading Analysis",
        description: "Failed to load the analysis data. The record may be corrupted.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Camera className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight" data-testid="text-app-title">
                PlumbaFix
              </h1>
              <p className="text-xs text-muted-foreground">Precision Plumbing</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "capture" ? "default" : "ghost"}
              size="icon"
              onClick={() => {
                setCurrentAnalysis(null);
                setViewMode("capture");
              }}
              className="min-w-10 min-h-10"
              data-testid="button-nav-camera"
            >
              <Camera className="w-5 h-5" />
            </Button>
            <Button
              variant={viewMode === "history" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("history")}
              className="min-w-10 min-h-10"
              data-testid="button-nav-history"
            >
              <HistoryIcon className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
              className="min-w-10 min-h-10"
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {analyzeMutation.isPending && <LoadingAnalysis isComplete={isAnalysisComplete} />}

          {viewMode === "capture" && !currentAnalysis && (
            <CameraCapture onImageCapture={handleImageCapture} />
          )}

          {viewMode === "results" && currentAnalysis && (
            <AnalysisResults
              analysis={currentAnalysis.response}
              imageData={currentAnalysis.imageData}
              onNewAnalysis={handleNewAnalysis}
            />
          )}

          {viewMode === "history" && (
            <AnalysisHistory
              history={history}
              onSelectAnalysis={handleSelectHistoryItem}
              onNewAnalysis={handleNewAnalysis}
            />
          )}
        </div>
      </main>
    </div>
  );
}
