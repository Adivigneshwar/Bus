import { useState, useMemo } from 'react';
import { Route, BusStatus } from '@/types/bus';
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown, Bus, Search } from "lucide-react";

interface RouteSelectorProps {
  routes: Route[];
  busStatuses?: Record<string, BusStatus>;
  selectedRouteId: string | null;
  onRouteSelect: (routeId: string) => void;
}

const RouteSelector = ({ routes, busStatuses = {}, selectedRouteId, onRouteSelect }: RouteSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  const filteredRoutes = useMemo(() => {
    if (!searchQuery.trim()) return routes;

    const query = searchQuery.toLowerCase();
    return routes.filter(route => {
      const busInfo = busStatuses[route.id];
      const busNumber = busInfo?.busNumber?.toLowerCase() || '';

      return (
        route.name.toLowerCase().includes(query) ||
        busNumber.includes(query) ||
        route.stops.some(stop => stop.toLowerCase().includes(query))
      );
    });
  }, [routes, busStatuses, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Bus className="h-4 w-4" />
          Select Your Route
        </label>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full h-14 justify-between text-base bg-card border-2 border-border hover:border-primary/50 transition-colors rounded-xl"
            >
              {selectedRoute ? (
                <div className="flex flex-col items-start gap-0.5 overflow-hidden">
                  <span className="font-medium truncate">{selectedRoute.name}</span>
                  {busStatuses[selectedRoute.id] && (
                    <span className="text-xs text-muted-foreground font-normal">
                      Bus #{busStatuses[selectedRoute.id].busNumber}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-muted-foreground">Search route, bus number, or stop...</span>
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Search route, bus #, or stop..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>No route found.</CommandEmpty>
                <CommandGroup>
                  {filteredRoutes.map((route) => {
                    const busInfo = busStatuses[route.id];
                    return (
                      <CommandItem
                        key={route.id}
                        value={route.id}
                        onSelect={(currentValue) => {
                          onRouteSelect(currentValue === selectedRouteId ? "" : currentValue);
                          setOpen(false);
                          setSearchQuery(""); // Optional: clear search on select
                        }}
                        className="py-3 px-4 cursor-pointer"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedRouteId === route.id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
                          <span className="font-medium">{route.name}</span>
                          {busInfo && (
                            <span className="text-xs text-muted-foreground truncate w-full">
                              Bus #{busInfo.busNumber} • {busInfo.currentLocation}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground/60 truncate w-full">
                            Stops: {route.stops.join(", ")}
                          </span>
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default RouteSelector;
