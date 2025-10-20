"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FirebaseService } from "@/lib/firebase";
import { PotholeReport } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import {
  MapPinIcon,
  EyeIcon,
  UserIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

// Fix for default markers in React Leaflet - only on client side
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
}

// Create custom icons for different status types
const createCustomIcon = (status: string, severity: string) => {
  const getColor = () => {
    switch (status) {
      case "pending": return "#FF6B6B";
      case "verified": return "#4ECDC4";
      case "fixed": return "#45B7D1";
      case "rejected": return "#96CEB4";
      default: return "#6B7280";
    }
  };

  const getSize = () => {
    switch (severity) {
      case "high": return [30, 30];
      case "medium": return [25, 25];
      case "low": return [20, 20];
      default: return [25, 25];
    }
  };

  const color = getColor();
  const [width, height] = getSize();

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: ${width}px;
        height: ${height}px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: white;
        font-weight: bold;
      ">
        !
      </div>
    `,
    iconSize: [width, height],
    iconAnchor: [width / 2, height / 2],
  });
};

interface RealtimeMapProps {
  onReportSelect?: (report: PotholeReport | null) => void;
  selectedReport?: PotholeReport | null;
  height?: string;
  showUserLocation?: boolean;
  enableLocationTracking?: boolean;
}

// Component to handle map bounds updates
function MapBoundsUpdater({ onBoundsChange }: { onBoundsChange: (bounds: L.LatLngBounds) => void }) {
  const map = useMap();

  useMapEvents({
    moveend: () => {
      onBoundsChange(map.getBounds());
    },
    zoomend: () => {
      onBoundsChange(map.getBounds());
    },
  });

  return null;
}

// Component to handle map resizing
function MapResizer() {
  const map = useMap();

  useEffect(() => {
    const handleResize = () => {
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    };

    // Initial resize
    handleResize();

    // Listen for window resize
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [map]);

  return null;
}

// Component to auto-fit map bounds to show all reports
function AutoFitBounds({ reports }: { reports: PotholeReport[] }) {
  const map = useMap();

  useEffect(() => {
    if (reports.length > 0) {
      const bounds = L.latLngBounds([]);
      
      reports.forEach(report => {
        bounds.extend([report.latitude, report.longitude]);
      });

      // Add some padding and fit the bounds
      if (bounds.isValid()) {
        // Use a small delay to ensure map is fully loaded
        setTimeout(() => {
          map.fitBounds(bounds, { 
            padding: [50, 50],
            maxZoom: 16 // Prevent too much zoom
          });
        }, 100);
      }
    } else {
      // If no reports, show NYC at reasonable zoom
      setTimeout(() => {
        map.setView([40.7128, -74.0060], 13);
      }, 100);
    }
  }, [reports, map]);

  return null;
}

// Component to handle user location
function UserLocationMarker({ showLocation }: { showLocation: boolean }) {
  const [position, setPosition] = useState<[number, number] | null>(null);
  const map = useMap();

  useEffect(() => {
    if (!showLocation) return;

    const getUserLocation = async () => {
      try {
        const location = await FirebaseService.getUserLocation();
        const newPosition: [number, number] = [location.latitude, location.longitude];
        setPosition(newPosition);
        
        // Only center map on user location if there are no other reports visible
        // This prevents overriding the auto-fit bounds
        const mapBounds = map.getBounds();
        if (!mapBounds.contains(newPosition)) {
          map.setView(newPosition, 13);
        }
      } catch (error) {
        console.error('Error getting user location:', error);
        // If geolocation fails, center on default location
        map.setView([40.7128, -74.0060], 13);
      }
    };

    getUserLocation();
  }, [showLocation, map]);

  if (!position) return null;

  const userIcon = L.divIcon({
    className: 'user-location-marker',
    html: `
      <div style="
        background-color: #3B82F6;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        animation: pulse 2s infinite;
      "></div>
      <style>
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.7; }
          100% { transform: scale(1); opacity: 1; }
        }
      </style>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  return (
    <Marker position={position} icon={userIcon}>
      <Popup>
        <div className="p-2">
          <h3 className="font-semibold text-blue-600">Your Location</h3>
          <p className="text-sm text-gray-600">
            {position[0].toFixed(4)}, {position[1].toFixed(4)}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}

export function RealtimeMap({
  onReportSelect,
  selectedReport,
  height = "600px",
  showUserLocation = true,
  enableLocationTracking = true,
}: RealtimeMapProps) {
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);
  const [loading, setLoading] = useState(true);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Default center (San Francisco)
  // Default location - New York City with higher zoom
  const defaultCenter: [number, number] = [40.7128, -74.0060];
  const defaultZoom = 15;

  useEffect(() => {
    let mounted = true;

    const initializeMap = async () => {
      try {
        if (enableLocationTracking) {
          // Get user location and center map
          const location = await FirebaseService.getUserLocation();
          // The UserLocationMarker component will handle centering
        }

        // Subscribe to real-time reports
        const unsubscribe = FirebaseService.subscribeToReports((newReports) => {
          if (mounted) {
            setReports(newReports);
            setLoading(false);
          }
        });

        unsubscribeRef.current = unsubscribe;
      } catch (error) {
        console.error('Error initializing map:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeMap();

    return () => {
      mounted = false;
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [enableLocationTracking]);

  // Subscribe to reports in visible area when bounds change
  useEffect(() => {
    if (!mapBounds) return;

    const bounds = {
      north: mapBounds.getNorth(),
      south: mapBounds.getSouth(),
      east: mapBounds.getEast(),
      west: mapBounds.getWest(),
    };

    // Unsubscribe from previous subscription
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
    }

    // Subscribe to reports in the new area
    const unsubscribe = FirebaseService.subscribeToReportsInArea(bounds, (areaReports) => {
      setReports(areaReports);
    });

    unsubscribeRef.current = unsubscribe;
  }, [mapBounds]);

  const handleMarkerClick = (report: PotholeReport) => {
    onReportSelect?.(report);
  };

  return (
    <div className="relative" style={{ height, minHeight: "400px" }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ 
          height: "100%", 
          width: "100%",
          minHeight: "400px",
          zIndex: 0
        }}
        className="rounded-lg"
        whenReady={() => {
          // Map is ready
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapResizer />
        <MapBoundsUpdater onBoundsChange={setMapBounds} />
        
        {showUserLocation && (
          <UserLocationMarker showLocation={enableLocationTracking} />
        )}
        
        {/* Auto-fit bounds to show all reports */}
        <AutoFitBounds reports={reports} />
        
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={createCustomIcon(report.status, report.severity)}
            eventHandlers={{
              click: () => handleMarkerClick(report),
            }}
          >
            <Popup>
              <div className="p-3 min-w-[250px]">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge status={report.status}>
                      {report.status.toUpperCase()}
                    </Badge>
                    <Badge severity={report.severity}>
                      {report.severity.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPinIcon className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">
                      {report.address || `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                    </span>
                  </div>
                  
                  {report.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {report.description}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <UserIcon className="h-4 w-4" />
                    <span>{report.userName || report.userEmail}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <ClockIcon className="h-4 w-4" />
                    <span>{formatRelativeTime(report.timestamp)}</span>
                  </div>
                  
                  {report.imageUrl && (
                    <img
                      src={report.imageUrl}
                      alt="Pothole"
                      className="w-full h-24 object-cover rounded mt-2"
                    />
                  )}
                  
                  <div className="flex space-x-2 mt-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleMarkerClick(report)}
                      className="flex-1"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {loading && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
          <div className="flex flex-col items-center space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Loading map data...</p>
          </div>
        </div>
      )}
      
      {reports.length > 0 && (
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 z-10">
          <div className="flex items-center space-x-2 text-sm">
            <ExclamationTriangleIcon className="h-4 w-4 text-orange-500" />
            <span className="font-medium">{reports.length} reports in view</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Export a dynamically imported version to avoid SSR issues
export default dynamic(() => Promise.resolve(RealtimeMap), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-800 rounded-lg">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
    </div>
  ),
});
