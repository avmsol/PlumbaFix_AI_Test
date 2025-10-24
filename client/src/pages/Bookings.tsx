import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, MapPin, Phone, Clock, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import type { Booking, User } from "@shared/schema";

interface BookingsProps {
  user: User;
}

type BookingStatus = "pending" | "accepted" | "in-progress" | "completed" | "cancelled";

const STATUS_COLORS: Record<BookingStatus, string> = {
  pending: "bg-yellow-500",
  accepted: "bg-blue-500",
  "in-progress": "bg-purple-500",
  completed: "bg-green-500",
  cancelled: "bg-red-500",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function Bookings({ user }: BookingsProps) {
  const { toast } = useToast();
  const isPlumber = user.role === "plumber";

  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/bookings/${id}/status`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({
        title: "Status Updated",
        description: "Booking status has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStatusUpdate = (bookingId: string, status: string) => {
    updateStatusMutation.mutate({ id: bookingId, status });
  };

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const activeBookings = bookings.filter(
    (b) => b.status === "accepted" || b.status === "in-progress"
  );
  const completedBookings = bookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  );

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-bookings-title">
          {isPlumber ? "Service Requests" : "My Bookings"}
        </h1>
        <p className="text-muted-foreground">
          {isPlumber
            ? "Manage incoming service requests and active jobs"
            : "Track your plumbing service requests"}
        </p>
      </div>

      {bookings.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No bookings yet</p>
          </CardContent>
        </Card>
      )}

      {pendingBookings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Pending Requests ({pendingBookings.length})
          </h2>
          <div className="grid gap-4">
            {pendingBookings.map((booking) => (
              <Card key={booking.id} data-testid={`card-booking-${booking.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{booking.issueDescription}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={STATUS_COLORS[(booking.status || "pending") as BookingStatus]}>
                          {STATUS_LABELS[(booking.status || "pending") as BookingStatus]}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{booking.serviceAddress}</p>
                        <p className="text-muted-foreground">
                          {booking.city}, {booking.state} {booking.zipCode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {booking.scheduledDate
                            ? format(new Date(booking.scheduledDate), "MMM d, yyyy")
                            : "Date TBD"}
                        </p>
                        <p className="text-muted-foreground">{booking.scheduledTime || "Time TBD"}</p>
                      </div>
                    </div>

                    {booking.contactPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <p>{booking.contactPhone}</p>
                      </div>
                    )}
                  </div>

                  {booking.customerNotes && (
                    <div className="pt-3 border-t">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Notes:</span> {booking.customerNotes}
                      </p>
                    </div>
                  )}

                  {isPlumber && booking.status === "pending" && (
                    <div className="flex gap-2 pt-3 border-t">
                      <Button
                        onClick={() => handleStatusUpdate(booking.id, "accepted")}
                        disabled={updateStatusMutation.isPending}
                        data-testid={`button-accept-${booking.id}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                        disabled={updateStatusMutation.isPending}
                        data-testid={`button-decline-${booking.id}`}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeBookings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Active Jobs ({activeBookings.length})</h2>
          <div className="grid gap-4">
            {activeBookings.map((booking) => (
              <Card key={booking.id} data-testid={`card-booking-${booking.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{booking.issueDescription}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={STATUS_COLORS[(booking.status || "pending") as BookingStatus]}>
                          {STATUS_LABELS[(booking.status || "pending") as BookingStatus]}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{booking.serviceAddress}</p>
                        <p className="text-muted-foreground">
                          {booking.city}, {booking.state} {booking.zipCode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {booking.scheduledDate
                            ? format(new Date(booking.scheduledDate), "MMM d, yyyy")
                            : "Date TBD"}
                        </p>
                        <p className="text-muted-foreground">{booking.scheduledTime || "Time TBD"}</p>
                      </div>
                    </div>

                    {booking.contactPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <p>{booking.contactPhone}</p>
                      </div>
                    )}
                  </div>

                  {isPlumber && (
                    <div className="flex gap-2 pt-3 border-t">
                      {booking.status === "accepted" && (
                        <Button
                          onClick={() => handleStatusUpdate(booking.id, "in-progress")}
                          disabled={updateStatusMutation.isPending}
                          data-testid={`button-start-${booking.id}`}
                        >
                          Start Job
                        </Button>
                      )}
                      {booking.status === "in-progress" && (
                        <Button
                          onClick={() => handleStatusUpdate(booking.id, "completed")}
                          disabled={updateStatusMutation.isPending}
                          data-testid={`button-complete-${booking.id}`}
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {completedBookings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">History ({completedBookings.length})</h2>
          <div className="grid gap-4">
            {completedBookings.map((booking) => (
              <Card key={booking.id} className="opacity-75" data-testid={`card-booking-${booking.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{booking.issueDescription}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={STATUS_COLORS[(booking.status || "pending") as BookingStatus]}>
                          {STATUS_LABELS[(booking.status || "pending") as BookingStatus]}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{booking.serviceAddress}</p>
                        <p className="text-muted-foreground">
                          {booking.city}, {booking.state} {booking.zipCode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {booking.scheduledDate
                            ? format(new Date(booking.scheduledDate), "MMM d, yyyy")
                            : "Date TBD"}
                        </p>
                        <p className="text-muted-foreground">{booking.scheduledTime || "Time TBD"}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
