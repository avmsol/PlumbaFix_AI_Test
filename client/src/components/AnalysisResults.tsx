import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, AlertTriangle, Camera, Wrench, Package, ClipboardList } from "lucide-react";
import type { AnalysisResponse } from "@shared/schema";

interface AnalysisResultsProps {
  analysis: AnalysisResponse;
  imageData: string;
  onNewAnalysis: () => void;
}

const severityConfig = {
  low: {
    icon: CheckCircle,
    color: "bg-green-500/10 text-green-600 border-green-500/20",
    label: "Low Priority",
  },
  medium: {
    icon: AlertCircle,
    color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    label: "Medium Priority",
  },
  high: {
    icon: AlertTriangle,
    color: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    label: "High Priority",
  },
  critical: {
    icon: AlertTriangle,
    color: "bg-red-500/10 text-red-600 border-red-500/20",
    label: "Critical",
  },
};

export function AnalysisResults({ analysis, imageData, onNewAnalysis }: AnalysisResultsProps) {
  console.log("AnalysisResults - Full analysis object:", analysis);
  console.log("AnalysisResults - repairSteps:", analysis.repairSteps);
  console.log("AnalysisResults - repairSteps length:", analysis.repairSteps?.length);
  
  // Fallback to medium if severity is invalid or undefined
  const severity = (analysis.severity && severityConfig[analysis.severity]) 
    ? analysis.severity 
    : "medium";
  const SeverityIcon = severityConfig[severity].icon;

  return (
    <div className="space-y-6 pb-6">
      <Card className="overflow-hidden">
        <img
          src={imageData}
          alt="Analyzed plumbing issue"
          className="w-full h-56 object-cover"
          data-testid="img-analyzed"
        />
      </Card>

      <Card className="p-6 space-y-4 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold leading-tight text-foreground" data-testid="text-issue-title">
              {analysis.issueTitle || "No title available"}
            </h1>
          </div>
          <Badge
            variant="outline"
            className={`${severityConfig[severity].color} flex items-center gap-1.5 px-3 py-1.5`}
            data-testid={`badge-severity-${severity}`}
          >
            <SeverityIcon className="w-4 h-4" data-testid={`icon-severity-${severity}`} />
            <span className="font-semibold text-xs uppercase tracking-wide" data-testid="text-severity-label">
              {severityConfig[severity].label}
            </span>
          </Badge>
        </div>

        <p className="text-base leading-relaxed text-foreground" data-testid="text-description">
          {analysis.description || "No description available"}
        </p>
      </Card>

      {analysis.parts && analysis.parts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" data-testid="icon-parts" />
            <h2 className="text-xl font-semibold" data-testid="heading-parts">Required Parts</h2>
          </div>
          <div className="space-y-3">
            {analysis.parts.map((part, index) => (
              <Card key={index} className="p-4 space-y-2 hover-elevate" data-testid={`card-part-${index}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-medium flex-1" data-testid={`text-part-name-${index}`}>
                    {part.name}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="flex items-center justify-center w-10 h-10 rounded-full font-semibold"
                    data-testid={`badge-quantity-${index}`}
                  >
                    {part.quantity}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground" data-testid={`text-part-description-${index}`}>
                  {part.description}
                </p>
                {part.specifications && part.specifications.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {part.specifications.map((spec, specIndex) => (
                      <p
                        key={specIndex}
                        className="text-xs text-muted-foreground"
                        data-testid={`text-part-spec-${index}-${specIndex}`}
                      >
                        • {spec}
                      </p>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {analysis.tools && analysis.tools.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-6 h-6 text-primary" data-testid="icon-tools" />
            <h2 className="text-xl font-semibold" data-testid="heading-tools">Required Tools</h2>
          </div>
          <div className="space-y-3">
            {analysis.tools.map((tool, index) => (
              <Card
                key={index}
                className="p-4 flex items-start gap-4 hover-elevate"
                data-testid={`card-tool-${index}`}
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Wrench className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <h3 className="text-base font-medium" data-testid={`text-tool-name-${index}`}>
                    {tool.name}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid={`text-tool-usage-${index}`}>
                    {tool.usageTip}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {analysis.repairSteps && analysis.repairSteps.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-primary" data-testid="icon-repair-steps" />
            <h2 className="text-xl font-semibold" data-testid="heading-repair-steps">Step-by-Step Repair Guide</h2>
          </div>
          <Card className="p-6 space-y-4">
            {analysis.repairSteps.map((step, index) => (
              <div
                key={index}
                className="flex items-start gap-4"
                data-testid={`div-repair-step-${index}`}
              >
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 font-semibold text-sm">
                  {index + 1}
                </div>
                <p className="text-base leading-relaxed pt-1 flex-1" data-testid={`text-repair-step-${index}`}>
                  {step}
                </p>
              </div>
            ))}
          </Card>
        </div>
      )}

      <Button
        size="lg"
        onClick={onNewAnalysis}
        className="w-full min-h-12"
        data-testid="button-new-analysis"
      >
        <Camera className="w-5 h-5 mr-2" />
        Analyze Another Issue
      </Button>
    </div>
  );
}
