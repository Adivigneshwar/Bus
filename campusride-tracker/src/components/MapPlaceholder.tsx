import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Bus, MapPin } from "lucide-react";

interface MapPlaceholderProps {
  currentLocation: string;
  routeName: string;
  lat?: number;
  lng?: number;
}

/* ---------------- Map Updater ---------------- */
const MapUpdater = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);

  return null;
};

/* ---------------- Bus Icon ---------------- */
const busIcon = L.divIcon({
  className: "custom-bus-icon",
  html: `
    <div class="bg-primary text-primary-foreground p-2 rounded-lg shadow-lg border-2 border-white 
                transform -translate-x-1/2 -translate-y-1/2">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
           viewBox="0 0 24 24">
        <path d="M8 6v6"/>
        <path d="M15 6v6"/>
        <path d="M2 12h19.6"/>
        <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2
                 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4
                 a2 2 0 0 0-2 2v10h3"/>
        <circle cx="7" cy="18" r="2"/>
        <circle cx="16" cy="18" r="2"/>
      </svg>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

/* ---------------- Main Component ---------------- */
const MapPlaceholder = ({
  currentLocation,
  routeName,
  lat,
  lng,
}: MapPlaceholderProps) => {
  const fallbackPosition: [number, number] = [13.0827, 80.2707]; // Chennai
  const hasLiveLocation = typeof lat === "number" && typeof lng === "number";
  const position: [number, number] = hasLiveLocation
    ? [lat!, lng!]
    : fallbackPosition;

  return (
    <div className="relative w-full h-64 bg-secondary rounded-xl overflow-hidden border border-border shadow-inner">

      {/* ---------------- MAP (Always Rendered) ---------------- */}
      <MapContainer
        center={position}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hasLiveLocation && (
          <>
            <Marker position={position} icon={busIcon}>
              <Popup>
                <div className="text-center">
                  <p className="font-bold">{routeName}</p>
                  <p className="text-xs">
                    Lat: {lat!.toFixed(6)} <br />
                    Lng: {lng!.toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>

            <MapUpdater lat={lat!} lng={lng!} />
          </>
        )}
      </MapContainer>

      {/* ---------------- Overlay Info ---------------- */}
      <div className="absolute bottom-3 left-3 right-3 z-[1000]">
        <div className="flex items-center gap-2 bg-card/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md border border-border/50">
          <MapPin className="h-4 w-4 text-primary animate-pulse" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground truncate">{routeName}</p>
            <p className="text-sm font-medium truncate">
              {hasLiveLocation
                ? `Live: ${lat!.toFixed(6)}, ${lng!.toFixed(6)}`
                : "Waiting for live location…"}
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- No Location Overlay ---------------- */}
      {!hasLiveLocation && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Bus className="h-6 w-6 animate-pulse" />
            <p className="text-sm">Live tracking not started</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPlaceholder;
