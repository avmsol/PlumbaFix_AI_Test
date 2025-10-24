import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Star, MapPin, DollarSign, Calendar, Phone, Home } from "lucide-react";
import type { Plumber, ServiceCategory } from "@shared/schema";

export function Marketplace() {
  const { toast } = useToast();
  const [searchCity, setSearchCity] = useState("");
  const [searchState, setSearchState] = useState("");
  const [selectedPlumber, setSelectedPlumber] = useState<Plumber | null>(null);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    issueDescription: "",
    serviceAddress: "",
    city: "",
    state: "",
    zipCode: "",
    contactPhone: "",
    scheduledDate: "",
    scheduledTime: "",
    customerNotes: "",
  });

  const { data: plumbers = [], isLoading } = useQuery<Plumber[]>({
    queryKey: ["/api/plumbers"],
  });

  const { data: categories = [] } = useQuery<ServiceCategory[]>({
    queryKey: ["/api/service-categories"],
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/bookings", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({
        title: "Booking Requested!",
        description: "The plumber will review your request and respond soon.",
      });
      setIsBookingDialogOpen(false);
      setBookingForm({
        issueDescription: "",
        serviceAddress: "",
        city: "",
        state: "",
        zipCode: "",
        contactPhone: "",
        scheduledDate: "",
        scheduledTime: "",
        customerNotes: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleBookPlumber = (plumber: Plumber) => {
    setSelectedPlumber(plumber);
    setIsBookingDialogOpen(true);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlumber) return;

    bookingMutation.mutate({
      plumberId: selectedPlumber.id,
      ...bookingForm,
    });
  };

  const filteredPlumbers = plumbers.filter((p) => {
    if (searchCity && p.serviceCity?.toLowerCase() !== searchCity.toLowerCase()) return false;
    if (searchState && p.serviceState?.toLowerCase() !== searchState.toLowerCase()) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-marketplace-title">Find a Plumber</h1>
          <p className="text-muted-foreground">Browse verified plumbers in your area</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search by Location</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search-city">City</Label>
              <Input
                id="search-city"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Enter city"
                data-testid="input-search-city"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-state">State</Label>
              <Input
                id="search-state"
                value={searchState}
                onChange={(e) => setSearchState(e.target.value)}
                placeholder="Enter state"
                data-testid="input-search-state"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => {
                  setSearchCity("");
                  setSearchState("");
                }}
                variant="outline"
                className="w-full"
                data-testid="button-clear-search"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading plumbers...</p>
        </div>
      )}

      {!isLoading && filteredPlumbers.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No plumbers found in this area</p>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlumbers.map((plumber) => (
          <Card key={plumber.id} className="hover-elevate" data-testid={`card-plumber-${plumber.id}`}>
            <CardHeader>
              <CardTitle className="text-lg">{plumber.businessName || "Professional Plumber"}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {plumber.serviceCity}, {plumber.serviceState}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {plumber.bio && (
                <p className="text-sm text-muted-foreground line-clamp-2">{plumber.bio}</p>
              )}

              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{plumber.averageRating || "0"}</span>
                <span className="text-sm text-muted-foreground">
                  ({plumber.totalReviews || 0} reviews)
                </span>
              </div>

              {plumber.yearsExperience && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Experience: </span>
                  <span className="font-medium">{plumber.yearsExperience} years</span>
                </div>
              )}

              {plumber.hourlyRate && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-semibold">${plumber.hourlyRate}/hr</span>
                </div>
              )}

              {plumber.specialties && (
                <div className="flex flex-wrap gap-2">
                  {plumber.specialties.split(",").slice(0, 3).map((specialty, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {specialty.trim()}
                    </Badge>
                  ))}
                </div>
              )}

              <Button
                onClick={() => handleBookPlumber(plumber)}
                className="w-full"
                data-testid={`button-book-${plumber.id}`}
              >
                Book Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book {selectedPlumber?.businessName}</DialogTitle>
            <DialogDescription>
              Fill out the details below to request a service
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitBooking} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="issue-description">Describe the Issue *</Label>
              <Textarea
                id="issue-description"
                value={bookingForm.issueDescription}
                onChange={(e) => setBookingForm({ ...bookingForm, issueDescription: e.target.value })}
                placeholder="What plumbing issue do you need help with?"
                required
                rows={3}
                data-testid="input-issue-description"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scheduled-date">Preferred Date *</Label>
                <Input
                  id="scheduled-date"
                  type="date"
                  value={bookingForm.scheduledDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, scheduledDate: e.target.value })}
                  required
                  data-testid="input-scheduled-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduled-time">Preferred Time *</Label>
                <Input
                  id="scheduled-time"
                  type="time"
                  value={bookingForm.scheduledTime}
                  onChange={(e) => setBookingForm({ ...bookingForm, scheduledTime: e.target.value })}
                  required
                  data-testid="input-scheduled-time"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-address">Service Address *</Label>
              <Input
                id="service-address"
                value={bookingForm.serviceAddress}
                onChange={(e) => setBookingForm({ ...bookingForm, serviceAddress: e.target.value })}
                placeholder="123 Main St"
                required
                data-testid="input-service-address"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="booking-city">City *</Label>
                <Input
                  id="booking-city"
                  value={bookingForm.city}
                  onChange={(e) => setBookingForm({ ...bookingForm, city: e.target.value })}
                  required
                  data-testid="input-booking-city"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="booking-state">State *</Label>
                <Input
                  id="booking-state"
                  value={bookingForm.state}
                  onChange={(e) => setBookingForm({ ...bookingForm, state: e.target.value })}
                  required
                  data-testid="input-booking-state"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="booking-zip">ZIP Code *</Label>
                <Input
                  id="booking-zip"
                  value={bookingForm.zipCode}
                  onChange={(e) => setBookingForm({ ...bookingForm, zipCode: e.target.value })}
                  required
                  data-testid="input-booking-zip"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-phone">Contact Phone *</Label>
              <Input
                id="contact-phone"
                type="tel"
                value={bookingForm.contactPhone}
                onChange={(e) => setBookingForm({ ...bookingForm, contactPhone: e.target.value })}
                placeholder="(555) 123-4567"
                required
                data-testid="input-contact-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-notes">Additional Notes</Label>
              <Textarea
                id="customer-notes"
                value={bookingForm.customerNotes}
                onChange={(e) => setBookingForm({ ...bookingForm, customerNotes: e.target.value })}
                placeholder="Any additional information..."
                rows={2}
                data-testid="input-customer-notes"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsBookingDialogOpen(false)}
                data-testid="button-cancel-booking"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={bookingMutation.isPending}
                data-testid="button-submit-booking"
              >
                {bookingMutation.isPending ? "Sending Request..." : "Submit Request"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
