import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Layers,
  Locate,
  Plus,
  Minus,
  Search,
  MapPin,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ShuttleMapStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  time?: string;
  day?: string;
  isOffice?: boolean;
}

interface ShuttleDetailMapProps {
  mode: "point" | "path" | "route";
  // For "point" mode:
  pointCoordinates?: { lat: number; lng: number } | null;
  pointRadius?: number; // meters
  onPointChange?: (coords: { lat: number; lng: number }) => void;
  // For "path" and "route" modes:
  stops?: ShuttleMapStop[];
  // General options:
  defaultCenter?: [number, number];
  defaultZoom?: number;
  helperText?: string;
  className?: string;
}

// Custom SVG Pin for single shuttle point
function createPointMarkerIcon() {
  return L.divIcon({
    className: "custom-point-pin",
    html: `
      <div style="position: relative; width: 34px; height: 42px; transform: translate(-50%, -100%); cursor: pointer; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35));">
        <svg viewBox="0 0 34 42" width="34" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 0C7.611 0 0 7.611 0 17C0 27.5 14.5 40.5 16.2 41.8C16.6 42.1 17.4 42.1 17.8 41.8C19.5 40.5 34 27.5 34 17C34 7.611 26.389 0 17 0Z" fill="#0089FF"/>
          <circle cx="17" cy="16" r="7" fill="white"/>
          <circle cx="17" cy="16" r="3.5" fill="#0089FF"/>
        </svg>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
  });
}

// Custom Numbered Stop Icon for Path / Route
function createStopMarkerIcon(index: number, name: string, time?: string) {
  return L.divIcon({
    className: "custom-stop-pin",
    html: `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%); cursor: pointer;">
        <!-- Top Label Bubble -->
        <div style="padding: 2px 7px; background: #0F172A; color: #FFFFFF; font-size: 11px; font-weight: 600; border-radius: 4px; white-space: nowrap; box-shadow: 0 2px 5px rgba(0,0,0,0.25); margin-bottom: 2px; border: 1px solid rgba(255,255,255,0.2);">
          ${index}. ${name}${time ? ` (${time})` : ""}
        </div>
        <!-- Pin Marker -->
        <div style="width: 26px; height: 32px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
          <svg viewBox="0 0 26 32" width="26" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 0C5.82 0 0 5.82 0 13C0 21 11 31 12.4 31.8C12.8 32.1 13.2 32.1 13.6 31.8C15 31 26 21 26 13C26 5.82 20.18 0 13 0Z" fill="#0089FF"/>
            <circle cx="13" cy="12" r="8" fill="white"/>
            <text x="13" y="16" font-size="10" font-weight="bold" fill="#0089FF" text-anchor="middle" font-family="sans-serif">${index}</text>
          </svg>
        </div>
      </div>
    `,
    iconSize: [30, 48],
    iconAnchor: [15, 48],
  });
}

export function ShuttleDetailMap({
  mode,
  pointCoordinates,
  pointRadius = 100,
  onPointChange,
  stops = [],
  defaultCenter = [21.1702, 72.8311], // Surat / Gujarat center
  defaultZoom = 12,
  helperText,
  className,
}: ShuttleDetailMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const pointMarkerRef = useRef<L.Marker | null>(null);
  const pointCircleRef = useRef<L.Circle | null>(null);
  const pathPolylineRef = useRef<L.Polyline | null>(null);
  const stopMarkersRef = useRef<L.Marker[]>([]);
  const currentTileLayerRef = useRef<L.TileLayer | null>(null);

  const [mapType, setMapType] = useState<"streets" | "satellite">("streets");
  const [searchQuery, setSearchQuery] = useState("");

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter = pointCoordinates
      ? [pointCoordinates.lat, pointCoordinates.lng] as [number, number]
      : stops.length > 0
      ? [stops[0].lat, stops[0].lng] as [number, number]
      : defaultCenter;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: defaultZoom,
      zoomControl: false,
      attributionControl: false,
    });

    const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      subdomains: "abc",
      maxZoom: 19,
    });

    streetLayer.addTo(map);
    currentTileLayerRef.current = streetLayer;

    // OpenStreetMap attribution in bottom right
    L.control
      .attribution({
        position: "bottomright",
        prefix: 'Leaflet | © <a href="https://openstreetmap.org" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      })
      .addTo(map);

    // Click handler for map in point mode
    map.on("click", (e: L.LeafletMouseEvent) => {
      const lat = parseFloat(e.latlng.lat.toFixed(6));
      const lng = parseFloat(e.latlng.lng.toFixed(6));
      if (onPointChange) {
        onPointChange({ lat, lng });
      }
    });

    mapInstanceRef.current = map;

    // Invalidate size after drawer transition completes
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Handle Map Type change (Street / Satellite)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    if (mapType === "streets") {
      const streets = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        subdomains: "abc",
        maxZoom: 19,
      });
      streets.addTo(map);
      currentTileLayerRef.current = streets;
    } else {
      const satellite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19 }
      );
      satellite.addTo(map);
      currentTileLayerRef.current = satellite;
    }
  }, [mapType]);

  // Handle Point Mode Marker & Radius Circle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || mode !== "point") return;

    if (pointCoordinates && !isNaN(pointCoordinates.lat) && !isNaN(pointCoordinates.lng)) {
      const latlng: [number, number] = [pointCoordinates.lat, pointCoordinates.lng];

      // Update / Create Marker
      if (pointMarkerRef.current) {
        pointMarkerRef.current.setLatLng(latlng);
      } else {
        const marker = L.marker(latlng, {
          icon: createPointMarkerIcon(),
          draggable: true,
        }).addTo(map);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          if (onPointChange) {
            onPointChange({
              lat: parseFloat(pos.lat.toFixed(6)),
              lng: parseFloat(pos.lat.toFixed(6)),
            });
          }
        });

        pointMarkerRef.current = marker;
      }

      // Update / Create Circle
      const radiusMeters = Math.max(10, pointRadius || 100);
      if (pointCircleRef.current) {
        pointCircleRef.current.setLatLng(latlng);
        pointCircleRef.current.setRadius(radiusMeters);
      } else {
        const circle = L.circle(latlng, {
          radius: radiusMeters,
          color: "#0089FF",
          fillColor: "#0089FF",
          fillOpacity: 0.18,
          weight: 2,
        }).addTo(map);
        pointCircleRef.current = circle;
      }
    } else {
      if (pointMarkerRef.current) {
        pointMarkerRef.current.remove();
        pointMarkerRef.current = null;
      }
      if (pointCircleRef.current) {
        pointCircleRef.current.remove();
        pointCircleRef.current = null;
      }
    }
  }, [mode, pointCoordinates, pointRadius, onPointChange]);

  // Handle Path / Route Mode Stops & Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || (mode !== "path" && mode !== "route")) return;

    // Clear existing stop markers
    stopMarkersRef.current.forEach((m) => m.remove());
    stopMarkersRef.current = [];

    // Clear existing polyline
    if (pathPolylineRef.current) {
      pathPolylineRef.current.remove();
      pathPolylineRef.current = null;
    }

    if (stops.length === 0) return;

    const latlngs: [number, number][] = [];

    stops.forEach((stop, idx) => {
      if (isNaN(stop.lat) || isNaN(stop.lng)) return;
      const pt: [number, number] = [stop.lat, stop.lng];
      latlngs.push(pt);

      const marker = L.marker(pt, {
        icon: createStopMarkerIcon(idx + 1, stop.name, stop.time),
      }).addTo(map);

      stopMarkersRef.current.push(marker);
    });

    if (latlngs.length >= 2) {
      const polyline = L.polyline(latlngs, {
        color: "#0089FF",
        weight: 4,
        opacity: 0.85,
        smoothFactor: 1,
      }).addTo(map);

      pathPolylineRef.current = polyline;

      // Fit map bounds to view all stops
      try {
        const bounds = L.latLngBounds(latlngs);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
      } catch (err) {
        // Ignore bounds error
      }
    } else if (latlngs.length === 1) {
      map.setView(latlngs[0], 14);
    }
  }, [mode, stops]);

  // Handle Search Input (lat, lng parsing or place query)
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const map = mapInstanceRef.current;
    if (!map || !searchQuery.trim()) return;

    const trimmed = searchQuery.trim();
    // Check if user pasted "lat, lng" e.g. "21.1049, 72.7538"
    const match = trimmed.match(/^(-?\d+(\.\d+)?)[,\s]+(-?\d+(\.\d+)?)$/);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[3]);
      map.setView([lat, lng], 15);
      if (mode === "point" && onPointChange) {
        onPointChange({ lat, lng });
      }
      return;
    }

    // Default coordinate preset queries for Surat / Gujarat landmarks
    const lower = trimmed.toLowerCase();
    if (lower.includes("abhva") || lower.includes("circle")) {
      map.setView([21.1049, 72.7538], 15);
      if (mode === "point" && onPointChange) onPointChange({ lat: 21.1049, lng: 72.7538 });
    } else if (lower.includes("bhimpor") || lower.includes("chokdi")) {
      map.setView([21.0968, 72.733], 15);
      if (mode === "point" && onPointChange) onPointChange({ lat: 21.0968, lng: 72.733 });
    } else if (lower.includes("dumas")) {
      map.setView([21.118, 72.744], 15);
      if (mode === "point" && onPointChange) onPointChange({ lat: 21.118, lng: 72.744 });
    } else if (lower.includes("airport") || lower.includes("surat")) {
      map.setView([21.1141, 72.7418], 15);
      if (mode === "point" && onPointChange) onPointChange({ lat: 21.1141, lng: 72.7418 });
    } else if (lower.includes("valsad") || lower.includes("uffizio")) {
      map.setView([20.5842, 72.8386], 15);
      if (mode === "point" && onPointChange) onPointChange({ lat: 20.5842, lng: 72.8386 });
    } else {
      // General pan
      map.setView([21.1702, 72.8311], 13);
    }
  };

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleLocateMe = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          map.setView([lat, lng], 15);
          if (mode === "point" && onPointChange) {
            onPointChange({
              lat: parseFloat(lat.toFixed(6)),
              lng: parseFloat(lng.toFixed(6)),
            });
          }
        },
        () => {
          // Fallback to default center
          map.setView(defaultCenter, 13);
        }
      );
    } else {
      map.setView(defaultCenter, 13);
    }
  };

  return (
    <div
      className={cn(
        "relative w-full h-full min-h-0 min-w-0 p-0 m-0 overflow-hidden select-none bg-slate-100 dark:bg-slate-950",
        className
      )}
    >
      {/* 1. Leaflet Container (100% full bleed, zero padding/margin) */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0 p-0 m-0" />

      {/* 2. Floating Search Bar (Top Left) */}
      <div className="absolute top-4 left-4 z-10 w-72 sm:w-84">
        <form
          onSubmit={handleSearch}
          className="flex items-center h-9 px-3 rounded-md bg-white/95 dark:bg-slate-900/95 border border-[#DFE3EB] dark:border-slate-800 shadow-md backdrop-blur-xs transition-all focus-within:ring-2 focus-within:ring-[#0089FF]/30 focus-within:border-[#0089FF]"
        >
          <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0 mr-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search a place or paste lat, lng..."
            className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </form>
      </div>

      {/* 3. Floating Map Controls (Top Right) */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        {/* Layer Switcher (Streets / Satellite) */}
        <button
          type="button"
          onClick={() => setMapType(mapType === "streets" ? "satellite" : "streets")}
          title={mapType === "streets" ? "Switch to Satellite" : "Switch to Streets"}
          className={cn(
            "h-8 w-8 rounded-md border flex items-center justify-center transition-all cursor-pointer shadow-md",
            mapType === "satellite"
              ? "bg-[#0089FF] text-white border-[#0089FF]"
              : "bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
          )}
        >
          <Layers className="h-4 w-4" />
        </button>

        {/* Locate Me */}
        <button
          type="button"
          onClick={handleLocateMe}
          title="Center on My Location"
          className="h-8 w-8 rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all cursor-pointer shadow-md"
        >
          <Locate className="h-4 w-4" />
        </button>

        {/* Zoom Controls */}
        <div className="flex flex-col rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 shadow-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom In"
            className="h-8 w-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border-b border-[#DFE3EB] dark:border-slate-800 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom Out"
            className="h-8 w-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Minus className="h-4 w-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* 4. Bottom Center Floating Helper Pill */}
      {mode === "point" && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/85 text-white text-[11px] font-medium shadow-lg backdrop-blur-xs border border-white/10 whitespace-nowrap">
            <MapPin className="h-3.5 w-3.5 text-[#0089FF]" />
            <span>{helperText || "Click anywhere on the map to place the shuttle point"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
