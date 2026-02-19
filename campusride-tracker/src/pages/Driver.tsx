import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/data/mockData";
import { Loader2, MapPin, Navigation, Bus, LogOut, Settings, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const LOCATIONS = [
    "College (Main Campus)",
    "Madipakkam",
    "Velachery",
    "Tambaram",
    "Chromepet",
    "Guindy",
    "Adyar",
    "Thiruvanmiyur",
    "T-Nagar",
    "Central Station",
    "Anna Nagar",
    "Porur"
];

const Driver = () => {
    const [selectedRoute, setSelectedRoute] = useState<string>("");
    const [isTripping, setIsTripping] = useState(false);
    const [isStarting, setIsStarting] = useState(false);
    const [currentTripId, setCurrentTripId] = useState<string | null>(null);
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [watchId, setWatchId] = useState<number | null>(null);

    const [busNumber, setBusNumber] = useState("");
    // Split Direction into From/To
    const [fromLocation, setFromLocation] = useState("");
    const [toLocation, setToLocation] = useState("");

    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const { toast } = useToast();
    const navigate = useNavigate();

    const selectedRouteName = routes.find((r) => r.id === selectedRoute)?.name || "";

    // Derived direction string
    const direction = fromLocation && toLocation ? `${fromLocation} to ${toLocation}` : "";

    const handleStartTrip = async () => {
        if (!selectedRoute) {
            toast({ title: "Select a route", variant: "destructive" });
            return;
        }
        if (!fromLocation || !toLocation) {
            toast({ title: "Select start and end locations", variant: "destructive" });
            return;
        }

        setIsStarting(true);

        // Get initial location before starting
        let initialLat = null;
        let initialLng = null;

        if (navigator.geolocation) {
            try {
                const position = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 0
                    });
                });
                initialLat = position.coords.latitude;
                initialLng = position.coords.longitude;
                setLocation({ lat: initialLat, lng: initialLng });
            } catch (e) {
                console.warn("Could not get initial location:", e);
                // Don't block trip start, but warn
                toast({ title: "Getting Location...", description: "Acquiring GPS signal.", variant: "default" });
            }
        }

        const { data, error } = await supabase
            .from("trips")
            .insert({
                route_id: selectedRoute,
                route_name: selectedRouteName,
                status: "started",
                latitude: initialLat,
                longitude: initialLng,
                bus_number: busNumber || null,
                direction: direction, // "Madipakkam to College"
                last_updated: new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            toast({ title: "Error starting trip", description: error.message, variant: "destructive" });
            setIsStarting(false);
            return;
        }

        setCurrentTripId(data.id);
        setIsTripping(true);
        setIsStarting(false);
        startTracking(data.id);

        toast({ title: "Trip Started", description: `Route: ${selectedRouteName}` });
    };

    const [lastSynced, setLastSynced] = useState<Date | null>(null);

    const startTracking = (tripId: string) => {
        if (!navigator.geolocation) {
            toast({ title: "Geolocation not supported", variant: "destructive" });
            return;
        }

        const id = navigator.geolocation.watchPosition(
            async (position) => {
                console.log("New Position:", position.coords.latitude, position.coords.longitude);
                const { latitude, longitude } = position.coords;
                setLocation({ lat: latitude, lng: longitude });

                const { error } = await supabase
                    .from("trips")
                    .update({
                        latitude,
                        longitude,
                        last_updated: new Date().toISOString(),
                    })
                    .eq("id", tripId);

                if (error) {
                    console.error("Location update failed:", error);
                    toast({ title: "Sync Failed", description: "Check internet connection.", variant: "destructive" });
                } else {
                    setLastSynced(new Date());
                }
            },
            (error) => {
                console.error("Geolocation error:", error);
                toast({ title: "Location Error", description: error.message || "Failed to get location", variant: "destructive" });
            },
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
        );

        setWatchId(id);
    };

    const handleUpdateBusInfo = async () => {
        if (!currentTripId) return;

        const { error } = await supabase
            .from("trips")
            .update({
                bus_number: busNumber,
                direction: direction
            })
            .eq("id", currentTripId);

        if (error) {
            toast({ title: "Update Failed", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Info Updated", description: "Bus info saved." });
            setIsDialogOpen(false);
        }
    };

    const handleStopTrip = async () => {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            setWatchId(null);
        }

        if (currentTripId) {
            await supabase
                .from("trips")
                .update({ status: "ended", ended_at: new Date().toISOString() })
                .eq("id", currentTripId);
        }

        setIsTripping(false);
        setCurrentTripId(null);
        setLocation(null);
        toast({ title: "Trip Ended", description: "Location sharing stopped." });
    };

    useEffect(() => {
        return () => {
            if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        };
    }, [watchId]);

    return (
        <div className="min-h-screen bg-background pb-24 flex flex-col">
            <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
                <div className="flex items-center gap-2">
                    <Bus className="h-6 w-6" />
                    <h1 className="text-lg font-bold">Driver Mode</h1>
                </div>
                <Button variant="ghost" size="icon" onClick={() => {
                    handleStopTrip();
                    supabase.auth.signOut().then(() => navigate("/login"));
                }}>
                    <LogOut className="h-5 w-5" />
                </Button>
            </header>

            <main className="flex-1 container max-w-md mx-auto p-4 space-y-6 flex flex-col justify-center">
                {!isTripping ? (
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Navigation className="h-5 w-5 text-primary" />
                                Trip Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Route Selection */}
                            <div className="space-y-2">
                                <Label>Select Route</Label>
                                <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                                    <SelectTrigger className="h-12">
                                        <SelectValue placeholder="Choose Route" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {routes.map((r) => (
                                            <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Bus Number</Label>
                                <Input
                                    placeholder="Enter Bus Number"
                                    value={busNumber}
                                    onChange={(e) => setBusNumber(e.target.value)}
                                />
                            </div>

                            {/* From / To Dropdowns */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>From</Label>
                                    <Select value={fromLocation} onValueChange={setFromLocation}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Start" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {LOCATIONS.map((loc) => (
                                                <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>To</Label>
                                    <Select value={toLocation} onValueChange={setToLocation}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="End" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {LOCATIONS.map((loc) => (
                                                <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <Button
                                className="w-full h-14 text-lg mt-4"
                                size="lg"
                                onClick={handleStartTrip}
                                disabled={!selectedRoute || !fromLocation || !toLocation || isStarting}
                            >
                                {isStarting ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Starting Trip...
                                    </>
                                ) : (
                                    "Start Trip"
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-0 shadow-lg bg-green-50 dark:bg-green-950/20">
                        <CardContent className="pt-6 text-center space-y-6">
                            <div className="flex justify-center">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75"></div>
                                    <div className="relative bg-green-600 text-white p-4 rounded-full">
                                        <MapPin className="h-8 w-8" />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">Live Tracking Active</h2>
                                <p className="text-muted-foreground mt-1">{selectedRouteName}</p>
                                {busNumber && <p className="text-sm font-medium mt-1">Bus: {busNumber}</p>}
                                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-1">
                                    <span>{fromLocation}</span>
                                    <ArrowRight className="h-3 w-3" />
                                    <span>{toLocation}</span>
                                </div>
                            </div>

                            {location && (
                                <div className="bg-background/50 p-3 rounded-lg text-sm font-mono">
                                    <p className="text-sm text-muted-foreground mt-2">
                                        Lat: {location.lat.toFixed(5)}<br />
                                        Lng: {location.lng.toFixed(5)}
                                    </p>
                                    {lastSynced && (
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Last Synced: {lastSynced.toLocaleTimeString()}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Change Info Dialog */}
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full">
                                        <Settings className="mr-2 h-4 w-4" />
                                        Change Trip Info
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Update Trip Details</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                        <div className="space-y-2">
                                            <Label>Bus Number</Label>
                                            <Input
                                                value={busNumber}
                                                onChange={(e) => setBusNumber(e.target.value)}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>From</Label>
                                                <Select value={fromLocation} onValueChange={setFromLocation}>
                                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        {LOCATIONS.map((loc) => (<SelectItem key={loc} value={loc}>{loc}</SelectItem>))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>To</Label>
                                                <Select value={toLocation} onValueChange={setToLocation}>
                                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        {LOCATIONS.map((loc) => (<SelectItem key={loc} value={loc}>{loc}</SelectItem>))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleUpdateBusInfo}>Save Changes</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            <Button variant="destructive" size="lg" className="w-full h-14 text-lg" onClick={handleStopTrip}>
                                Stop Trip
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </main>
        </div >
    );
};

export default Driver;
