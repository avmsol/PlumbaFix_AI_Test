import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PlumberRegistrationProps {
  onComplete: () => void;
}

export function PlumberRegistration({ onComplete }: PlumberRegistrationProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: "",
    bio: "",
    yearsExperience: "",
    licenseNumber: "",
    hourlyRate: "",
    emergencyRate: "",
    serviceCity: "",
    serviceState: "",
    serviceZipCodes: "",
    specialties: "",
  });

  const registerMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/plumbers/register", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Registration Complete!",
        description: "Your plumber profile has been created successfully.",
      });
      onComplete();
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to create plumber profile",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen p-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Plumber Profile</CardTitle>
            <CardDescription>
              Tell us about your business so customers can find and book you
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => handleChange("businessName", e.target.value)}
                    placeholder="Joe's Plumbing Services"
                    data-testid="input-business-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="yearsExperience">Years of Experience</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    value={formData.yearsExperience}
                    onChange={(e) => handleChange("yearsExperience", e.target.value)}
                    placeholder="10"
                    data-testid="input-years-experience"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">About Your Business</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  placeholder="Describe your services, expertise, and what makes your business unique..."
                  rows={4}
                  data-testid="input-bio"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="licenseNumber">License Number (Optional)</Label>
                  <Input
                    id="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={(e) => handleChange("licenseNumber", e.target.value)}
                    placeholder="PL-123456"
                    data-testid="input-license"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specialties">Specialties</Label>
                  <Input
                    id="specialties"
                    value={formData.specialties}
                    onChange={(e) => handleChange("specialties", e.target.value)}
                    placeholder="Leak repair, drain cleaning, water heaters"
                    data-testid="input-specialties"
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Service Area</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="serviceCity">City</Label>
                    <Input
                      id="serviceCity"
                      value={formData.serviceCity}
                      onChange={(e) => handleChange("serviceCity", e.target.value)}
                      placeholder="San Francisco"
                      required
                      data-testid="input-city"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="serviceState">State</Label>
                    <Input
                      id="serviceState"
                      value={formData.serviceState}
                      onChange={(e) => handleChange("serviceState", e.target.value)}
                      placeholder="CA"
                      required
                      data-testid="input-state"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="serviceZipCodes">ZIP Codes</Label>
                    <Input
                      id="serviceZipCodes"
                      value={formData.serviceZipCodes}
                      onChange={(e) => handleChange("serviceZipCodes", e.target.value)}
                      placeholder="94102, 94103, 94104"
                      required
                      data-testid="input-zip-codes"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Pricing</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={formData.hourlyRate}
                      onChange={(e) => handleChange("hourlyRate", e.target.value)}
                      placeholder="75"
                      required
                      data-testid="input-hourly-rate"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyRate">Emergency Rate ($)</Label>
                    <Input
                      id="emergencyRate"
                      type="number"
                      value={formData.emergencyRate}
                      onChange={(e) => handleChange("emergencyRate", e.target.value)}
                      placeholder="150"
                      data-testid="input-emergency-rate"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button
                  type="submit"
                  disabled={registerMutation.isPending}
                  data-testid="button-submit-registration"
                >
                  {registerMutation.isPending ? "Creating Profile..." : "Complete Registration"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
