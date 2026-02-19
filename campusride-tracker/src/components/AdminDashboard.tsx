import { useState } from "react";
import {
  Play,
  Square,
  Bus,
  Send,
  AlertTriangle,
  LogOut,
  CheckCircle,
  Navigation,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { routes } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard = ({ onLogout }: AdminDashboardProps) => {
  const [isTripping, setIsTripping] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string>("");
  const [busNumber, setBusNumber] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [currentTripId, setCurrentTripId] = useState<string | null>(null);

  const { toast } = useToast();

  const selectedRouteName =
    routes.find((r) => r.id === selectedRoute)?.name || "";

  /* ===================== START TRIP ===================== */
  const handleStartTrip = async () => {
    if (!selectedRoute) {
      toast({
        title: "Select a route",
        description: "Please select a route before starting the trip.",
        variant: "destructive",
      });
      return;
    }

    const { data, error } = await supabase
      .from("trips")
      .insert({
        route_id: selectedRoute,
        route_name: selectedRouteName,
        status: "started",
        bus_number: busNumber || null,
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      toast({
        title: "Database Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    setCurrentTripId(data.id);
    setIsTripping(true);

    toast({
      title: "Trip Started",
      description: "Trip successfully saved in database.",
    });
  };

  /* ===================== END TRIP ===================== */
  const handleStopTrip = async () => {
    if (!currentTripId) return;

    const { error } = await supabase
      .from("trips")
      .update({
        status: "ended",
        ended_at: new Date().toISOString(),
      })
      .eq("id", currentTripId);

    if (error) {
      console.error(error);
      toast({
        title: "Database Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    setIsTripping(false);
    setCurrentTripId(null);

    toast({
      title: "Trip Ended",
      description: "Trip has been ended and updated in database.",
    });
  };

  /* ===================== UPDATE BUS NUMBER ===================== */
  const handleUpdateBusNumber = async () => {
    if (!currentTripId || !busNumber) {
      toast({
        title: "Missing Information",
        description: "Start a trip and enter a bus number.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase
      .from("trips")
      .update({ bus_number: busNumber })
      .eq("id", currentTripId);

    if (error) {
      toast({
        title: "Database Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Bus Number Updated",
      description: `Bus number updated to ${busNumber}.`,
    });

    setBusNumber("");
  };

  /* ===================== SEND ALERT (OPTIONAL) ===================== */
  const handleSendAlert = async () => {
    if (!selectedRoute || !alertMessage.trim()) {
      toast({
        title: "Missing Information",
        description: "Select route and enter alert message.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase.from("alerts").insert({
      route_id: selectedRoute,
      message: alertMessage,
    });

    if (error) {
      toast({
        title: "Database Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Alert Sent",
      description: "Alert saved and sent to students.",
    });

    setAlertMessage("");
  };

  /* ===================== UI ===================== */
  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="bg-primary text-primary-foreground sticky top-0 z-40">
        <div className="container max-w-lg mx-auto px-4 py-4 flex justify-between">
          <div className="flex gap-3 items-center">
            <Bus />
            <div>
              <h1 className="font-bold">Driver Dashboard</h1>
              <p className="text-xs opacity-80">CampusRide Admin</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout}>
            <LogOut />
          </Button>
        </div>
      </header>

      <main className="container max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* ROUTE SELECT */}
        <Card>
          <CardHeader>
            <CardTitle className="flex gap-2">
              <Navigation /> Select Route
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedRoute} onValueChange={setSelectedRoute}>
              <SelectTrigger>
                <SelectValue placeholder="Choose route" />
              </SelectTrigger>
              <SelectContent>
                {routes.map((route) => (
                  <SelectItem key={route.id} value={route.id}>
                    {route.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* TRIP CONTROL */}
        <Card>
          <CardHeader className="flex justify-between">
            <CardTitle>Trip Control</CardTitle>
            {isTripping && <Badge variant="status">Broadcasting</Badge>}
          </CardHeader>
          <CardContent>
            {!isTripping ? (
              <Button className="w-full" onClick={handleStartTrip}>
                <Play className="mr-2" /> Start Trip
              </Button>
            ) : (
              <>
                <p className="text-center font-semibold mb-3">
                  Trip in Progress – {selectedRouteName}
                </p>
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={handleStopTrip}
                >
                  <Square className="mr-2" /> End Trip
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* BUS NUMBER */}
        <Card>
          <CardHeader>
            <CardTitle>Update Bus Number</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              value={busNumber}
              onChange={(e) => setBusNumber(e.target.value)}
              placeholder="Enter bus number"
            />
            <Button className="w-full mt-3" onClick={handleUpdateBusNumber}>
              Update Bus Number
            </Button>
          </CardContent>
        </Card>

        {/* ALERT */}
        <Card>
          <CardHeader>
            <CardTitle>Send Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Type alert..."
            />
            <Button className="w-full mt-3" onClick={handleSendAlert}>
              <Send className="mr-2" /> Send Alert
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;
