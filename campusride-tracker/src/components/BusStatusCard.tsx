import { useState, useEffect } from "react";
import { Clock, Navigation } from "lucide-react";
import { BusStatus, Route } from "@/types/bus";
import MapPlaceholder from "./MapPlaceholder";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

interface BusStatusCardProps {
  status: BusStatus;
  route: Route;
}

const BusStatusCard = ({ status, route }: BusStatusCardProps) => {
  const [liveLocation, setLiveLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(status.lastUpdated);
  const [currentBusNumber, setCurrentBusNumber] = useState<string>(status.busNumber);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [studentLocation, setStudentLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Haversine formula to calculate distance in km
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  useEffect(() => {
    let isMounted = true;

    /* -------- Initial fetch -------- */
    const fetchActiveTrip = async () => {
      const { data } = await supabase
        .from("trips")
        .select("*")
        .eq("route_id", route.id)
        .eq("status", "started")
        .order("last_updated", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!isMounted) return;

      if (data) {
        setIsLive(true);

        if (data.latitude && data.longitude) {
          setLiveLocation({ lat: data.latitude, lng: data.longitude });
        }

        if (data.bus_number) {
          setCurrentBusNumber(data.bus_number);
        }

        setLastUpdated(new Date(data.last_updated || data.created_at));
      } else {
        setIsLive(false);
        setLiveLocation(null);
      }
    };

    fetchActiveTrip();

    /* -------- Realtime subscription -------- */
    const channel = supabase
      .channel(`trip-tracking-${route.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "trips",
          filter: `route_id=eq.${route.id}`,
        },
        (payload) => {
          const trip = payload.new as any;

          if (!isMounted) return;

          if (trip.status === "started") {
            setIsLive(true);

            if (trip.latitude && trip.longitude) {
              setLiveLocation({ lat: trip.latitude, lng: trip.longitude });
            }

            if (trip.bus_number) {
              setCurrentBusNumber(trip.bus_number);
            }

            setLastUpdated(new Date(trip.last_updated || trip.created_at));
          }

          if (trip.status === "ended") {
            setIsLive(false);
            setLiveLocation(null);
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [route.id]);

  useEffect(() => {
    if (studentLocation) {
      console.log("Student Location:", studentLocation);
    }
    if (liveLocation) {
      console.log("Driver Location:", liveLocation);
    }
  }, [studentLocation, liveLocation]);

  const calculateETA = (distanceKm: number) => {
    const averageSpeedKmH = 30; // Assumed average speed in km/h
    const timeHours = distanceKm / averageSpeedKmH;
    const timeMinutes = Math.round(timeHours * 60);
    return timeMinutes;
  };

  return (
    <Card className="border-0 overflow-hidden">
      {/* Header */}
      <div className="bg-primary text-primary-foreground px-6 pt-8 pb-6 text-center">
        <p className="text-sm font-medium opacity-80 uppercase tracking-wider mb-2">
          Today&apos;s Bus Number
        </p>

        <div className="text-4xl font-bold mb-3">
          {currentBusNumber}
        </div>

        <div className="flex items-center justify-center gap-2">
          {isLive ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-sm font-medium">Live Tracking Active</span>
            </>
          ) : (
            <span className="text-sm opacity-80">Not Currently Live</span>
          )}
        </div>
      </div>

      <CardContent className="p-5 space-y-5">
        {/* ETA & Status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wide">ETA</span>
            </div>
            <p className="text-2xl font-bold">
              {studentLocation && liveLocation ? (
                (() => {
                  const minutes = calculateETA(calculateDistance(studentLocation.lat, studentLocation.lng, liveLocation.lat, liveLocation.lng));
                  return minutes <= 0 ? (
                    <span className="text-green-600">Arrived</span>
                  ) : (
                    <span>Arriving in {minutes} mins</span>
                  );
                })()
              ) : (
                status.eta
              )}
            </p>
          </div>

          <div className="bg-secondary rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Navigation className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wide">Status</span>
            </div>
            <p className="text-lg font-semibold text-green-600">
              {isLive ? "On Route" : "Idle"}
            </p>
          </div>
        </div>

        {/* Distance to Bus */}
        <div className="bg-secondary rounded-xl p-4 mt-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Navigation className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wide">Distance to Bus</span>
            </div>
            <button
              onClick={() => {
                if ("geolocation" in navigator) {
                  navigator.geolocation.getCurrentPosition((position) => {
                    setStudentLocation({
                      lat: position.coords.latitude,
                      lng: position.coords.longitude
                    });
                  });
                } else {
                  alert("Geolocation is not available in your browser.");
                }
              }}
              className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90 transition-colors"
            >
              Check Distance
            </button>
          </div>

          {studentLocation && liveLocation ? (
            <p className="text-xl font-bold">
              {calculateDistance(
                studentLocation.lat,
                studentLocation.lng,
                liveLocation.lat,
                liveLocation.lng
              ).toFixed(2)} km
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {studentLocation ? "Waiting for bus location..." : "Click to check distance"}
            </p>
          )}
        </div>

        {/* Map (ALWAYS rendered safely) */}
        <MapPlaceholder
          currentLocation={
            liveLocation
              ? `Lat: ${liveLocation.lat.toFixed(6)}, Lng: ${liveLocation.lng.toFixed(6)}`
              : status.currentLocation
          }
          routeName={route.name}
          lat={liveLocation?.lat}
          lng={liveLocation?.lng}
        />

        <p className="text-xs text-center text-muted-foreground">
          Last updated:{" "}
          {lastUpdated.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </p>
      </CardContent>
    </Card>
  );
};

export default BusStatusCard;
