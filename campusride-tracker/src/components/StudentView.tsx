import { useState, useEffect } from "react";
import { Calendar, Bus, LogOut, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import RouteSelector from "./RouteSelector";
import BusStatusCard from "./BusStatusCard";
import AlertBanner from "./AlertBanner";
import { routes, busStatuses as initialBusStatuses, alerts, scheduleStatus } from "@/data/mockData";
import { ScheduleStatus, BusStatus } from "@/types/bus";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

const getStatusLabel = (status: ScheduleStatus) => {
  switch (status) {
    case "half-day":
      return { label: "Half Day", variant: "status-warning" as const };
    case "holiday":
      return { label: "Holiday", variant: "destructive" as const };
    default:
      return { label: "Regular Day", variant: "status" as const };
  }
};

const StudentView = () => {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [liveBusStatuses, setLiveBusStatuses] = useState<Record<string, BusStatus>>(initialBusStatuses);

  // Fetch active trips from Supabase
  useEffect(() => {
    const fetchActiveTrips = async () => {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('status', 'started');

      if (error) {
        console.error("Error fetching trips:", error);
        return;
      }

      if (data) {
        const newStatuses: Record<string, BusStatus> = { ...initialBusStatuses };

        data.forEach((trip: any) => {
          if (trip.route_id) {
            newStatuses[trip.route_id] = {
              routeId: trip.route_id,
              busNumber: trip.bus_number || 'Unknown',
              currentLocation: 'Live on Route', // Simple default for list view
              eta: 'Calculating...',
              isActive: true,
              lastUpdated: new Date(trip.last_updated || trip.created_at)
            };
          }
        });

        setLiveBusStatuses(newStatuses);
      }
    };

    fetchActiveTrips();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('public:trips')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trips' },
        (payload) => {
          console.log('Realtime update:', payload);
          fetchActiveTrips(); // Refetch on any change for simplicity or process payload
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const selectedRoute = routes.find(r => r.id === selectedRouteId);
  const busStatus = selectedRouteId ? liveBusStatuses[selectedRouteId] : null;

  const routeAlerts = selectedRouteId
    ? alerts.filter(a => a.routeId === selectedRouteId || a.routeId === "all")
    : [];

  const statusInfo = getStatusLabel(scheduleStatus);
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const activeBuses = Object.values(liveBusStatuses).filter(status => status.isActive);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="container max-w-lg mx-auto px-4 py-4 flex justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">CampusRide</h1>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {today}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {activeBuses.length > 0 && (
                    <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full animate-pulse" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 font-semibold border-b bg-secondary/50">
                  Active Buses ({activeBuses.length})
                </div>
                <ScrollArea className="h-72">
                  <div className="p-4 space-y-4">
                    {activeBuses.length > 0 ? (
                      activeBuses.map((status) => {
                        const route = routes.find(r => r.id === status.routeId);
                        return (
                          <div key={status.routeId} className="flex flex-col gap-1 border-b pb-3 last:border-0 last:pb-0">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-sm flex items-center gap-2">
                                {route?.name || 'Unknown Route'}
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                              </span>
                            </div>

                            {route?.stops && route.stops.length > 0 && (
                              <div className="text-xs text-muted-foreground/80">
                                {route.stops[0]} → {route.stops[route.stops.length - 1]}
                              </div>
                            )}

                            <div className="flex justify-between items-center text-xs text-muted-foreground mt-1">
                              <Badge variant="outline" className="text-xs font-normal">
                                Bus #{status.busNumber}
                              </Badge>
                              <span>{status.currentLocation}</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Bus className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No buses currently active</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>

            <Badge variant={statusInfo.variant} className="hidden sm:inline-flex">{statusInfo.label}</Badge>
            <Button variant="ghost" size="icon" onClick={() => supabase.auth.signOut()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container max-w-lg mx-auto px-4 py-6 space-y-6">
        <RouteSelector
          routes={routes}
          busStatuses={liveBusStatuses}
          selectedRouteId={selectedRouteId}
          onRouteSelect={setSelectedRouteId}
        />

        {routeAlerts.length > 0 && <AlertBanner alerts={routeAlerts} />}

        {/* Stable Map Rendering */}
        {selectedRoute ? (
          <BusStatusCard
            route={selectedRoute}
            status={busStatus ?? liveBusStatuses[selectedRoute.id]}
          />
        ) : (
          <div className="text-center py-16">
            <Bus className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select Your Route</h3>
            <p className="text-muted-foreground">
              Choose your bus route to see live tracking details.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentView;
