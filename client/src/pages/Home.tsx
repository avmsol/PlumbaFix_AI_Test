import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CameraCapture } from "@/components/CameraCapture";
import { AnalysisResults } from "@/components/AnalysisResults";
import { AnalysisHistory } from "@/components/AnalysisHistory";
import { LoadingAnalysis } from "@/components/LoadingAnalysis";
import { RoleSelection } from "@/components/RoleSelection";
import { PlumberRegistration } from "@/components/PlumberRegistration";
import { Marketplace } from "@/pages/Marketplace";
import { Bookings } from "@/pages/Bookings";
import { Camera, History as HistoryIcon, LogOut, Calendar, Search, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Analysis, AnalysisResponse, User, Plumber } from "@shared/schema";

type ViewMode = "capture" | "results" | "history" | "marketplace" | "bookings";

export default function Home() {
  const { logout } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("capture");
  const [currentAnalysis, setCurrentAnalysis] = useState<{
    response: AnalysisResponse;
    imageData: string;
  } | null>(null);
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const { toast } = useToast();

  // Fetch current user
  const { data: user, isLoading: isLoadingUser } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  // Fetch plumber profile if user is a plumber
  const { data: plumberProfile, isLoading: isLoadingPlumber } = useQuery<Plumber>({
    queryKey: ["/api/plumbers/me"],
    enabled: user?.role === "plumber",
    retry: false, // Don't retry if not found
  });

  const { data: history = [], isLoading: isLoadingHistory } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  // Role selection mutation
  const updateRoleMutation = useMutation({
    mutationFn: async (role: "customer" | "plumber") => {
      const res = await apiRequest("PATCH", "/api/user/role", { role });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (imageData: string) => {
      setIsAnalysisComplete(false);
      const res = await apiRequest("POST", "/api/analyze", { imageData });
      const savedAnalysis = await res.json() as Analysis;
      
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
      const parts = typeof analysis.parts === 'string' 
        ? JSON.parse(analysis.parts) 
        : analysis.parts;
      const tools = typeof analysis.tools === 'string' 
        ? JSON.parse(analysis.tools) 
        : analysis.tools;
      const repairSteps = typeof analysis.repairSteps === 'string' 
        ? JSON.parse(analysis.repairSteps) 
        : (Array.isArray(analysis.repairSteps) ? analysis.repairSteps : []);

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

  const handleRoleSelection = (role: "customer" | "plumber") => {
    updateRoleMutation.mutate(role);
  };

  const handleRegistrationComplete = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/plumbers/me"] });
  };

  // Loading state
  if (isLoadingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // No user (shouldn't happen if authenticated)
  if (!user) {
    return null;
  }

  // Show role selection if user hasn't chosen a role
  if (!user.role || user.role === "customer") {
    // Check if we need role selection
    if (!user.role) {
      return <RoleSelection onSelectRole={handleRoleSelection} />;
    }
  }

  // Show plumber registration if user is plumber but has no profile
  if (user.role === "plumber") {
    if (isLoadingPlumber) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      );
    }

    if (!plumberProfile) {
      return <PlumberRegistration onComplete={handleRegistrationComplete} />;
    }
  }

  const isPlumber = user.role === "plumber";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-card border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              {isPlumber ? (
                <Wrench className="w-6 h-6 text-primary-foreground" />
              ) : (
                <Camera className="w-6 h-6 text-primary-foreground" />
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight" data-testid="text-app-title">
                PlumbaFix
              </h1>
              <p className="text-xs text-muted-foreground">
                {isPlumber ? "Plumber Dashboard" : "Precision Plumbing"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isPlumber && (
              <>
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
                  variant={viewMode === "marketplace" ? "default" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("marketplace")}
                  className="min-w-10 min-h-10"
                  data-testid="button-nav-marketplace"
                >
                  <Search className="w-5 h-5" />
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
              </>
            )}
            <Button
              variant={viewMode === "bookings" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("bookings")}
              className="min-w-10 min-h-10"
              data-testid="button-nav-bookings"
            >
              <Calendar className="w-5 h-5" />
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

          {!isPlumber && viewMode === "capture" && !currentAnalysis && (
            <CameraCapture onImageCapture={handleImageCapture} />
          )}

          {!isPlumber && viewMode === "results" && currentAnalysis && (
            <AnalysisResults
              analysis={currentAnalysis.response}
              imageData={currentAnalysis.imageData}
              onNewAnalysis={handleNewAnalysis}
            />
          )}

          {!isPlumber && viewMode === "history" && (
            <AnalysisHistory
              history={history}
              onSelectAnalysis={handleSelectHistoryItem}
              onNewAnalysis={handleNewAnalysis}
            />
          )}

          {!isPlumber && viewMode === "marketplace" && (
            <Marketplace />
          )}

          {viewMode === "bookings" && (
            <Bookings user={user} />
          )}
        </div>
      </main>
    </div>
  );
}
