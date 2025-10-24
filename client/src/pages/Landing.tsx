import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Wrench, Clock, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { loginWithRedirect } = useAuth();
  
  const features = [
    {
      icon: Camera,
      title: "Snap a Photo",
      description: "Capture any plumbing issue with your camera or upload an existing photo",
    },
    {
      icon: Wrench,
      title: "Get Expert Analysis",
      description: "AI-powered diagnosis with detailed parts lists and repair instructions",
    },
    {
      icon: Clock,
      title: "Save Time & Money",
      description: "Know exactly what you need before going to the hardware store",
    },
    {
      icon: Shield,
      title: "Professional Results",
      description: "Confidence in your repairs with AI-backed recommendations",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-primary" data-testid="heading-landing-title">
            PlumbaFix
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-landing-tagline">
            Precision Plumbing with Every Click
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="text-landing-description">
            Your AI-powered plumbing assistant. Snap a photo of any plumbing issue and get instant expert diagnosis, 
            complete parts lists, and step-by-step repair guidance.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
            <Button 
              size="lg" 
              className="text-lg px-8 h-14"
              onClick={() => loginWithRedirect()}
              data-testid="button-login"
            >
              Get Started
            </Button>
            <p className="text-sm text-muted-foreground" data-testid="text-login-info">
              Sign in to save your repair history
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index} 
                className="p-6 hover-elevate"
                data-testid={`card-feature-${index}`}
              >
                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-3 rounded-xl" data-testid={`icon-feature-${index}`}>
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold" data-testid={`text-feature-title-${index}`}>
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid={`text-feature-description-${index}`}>
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold" data-testid="heading-how-it-works">
            How It Works
          </h2>
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 max-w-3xl mx-auto pt-6">
            <div className="flex-1 space-y-2 text-center">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-full flex items-center justify-center mx-auto font-bold text-xl" data-testid="badge-step-1">
                1
              </div>
              <p className="font-medium" data-testid="text-step-1">
                Photograph the issue
              </p>
            </div>
            <div className="flex-1 space-y-2 text-center">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-full flex items-center justify-center mx-auto font-bold text-xl" data-testid="badge-step-2">
                2
              </div>
              <p className="font-medium" data-testid="text-step-2">
                AI analyzes the problem
              </p>
            </div>
            <div className="flex-1 space-y-2 text-center">
              <div className="bg-primary text-primary-foreground w-12 h-12 rounded-full flex items-center justify-center mx-auto font-bold text-xl" data-testid="badge-step-3">
                3
              </div>
              <p className="font-medium" data-testid="text-step-3">
                Get parts & repair guide
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
