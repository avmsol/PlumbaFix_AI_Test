import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Wrench } from "lucide-react";

interface RoleSelectionProps {
  onSelectRole: (role: "customer" | "plumber") => void;
}

export function RoleSelection({ onSelectRole }: RoleSelectionProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-primary/5 to-primary/10">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to PlumbaFix</h1>
          <p className="text-muted-foreground">How would you like to use PlumbaFix?</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="hover-elevate cursor-pointer" onClick={() => onSelectRole("customer")} data-testid="card-role-customer">
            <CardHeader className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Camera className="w-10 h-10 text-primary" />
              </div>
              <CardTitle>I Need a Plumber</CardTitle>
              <CardDescription>Get AI diagnosis and book professional plumbers</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Upload photos for instant AI plumbing diagnosis</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Find and book verified plumbers near you</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Track service requests and view history</span>
                </li>
              </ul>
              <Button className="w-full" data-testid="button-select-customer">
                Continue as Customer
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer" onClick={() => onSelectRole("plumber")} data-testid="card-role-plumber">
            <CardHeader className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Wrench className="w-10 h-10 text-primary" />
              </div>
              <CardTitle>I Am a Plumber</CardTitle>
              <CardDescription>Grow your business with on-demand service requests</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Receive service requests from nearby customers</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Manage your schedule and availability</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">✓</span>
                  <span>Build your reputation with customer reviews</span>
                </li>
              </ul>
              <Button className="w-full" variant="outline" data-testid="button-select-plumber">
                Continue as Plumber
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
