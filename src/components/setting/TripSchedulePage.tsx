import React, { useState, useEffect, useRef, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "sonner";
import {
  Plus,
  RotateCcw,
  Download,
  Copy,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ArrowUpDown,
  Check,
  X,
  Trash2,
  Edit2,
  Star,
  Settings,
  MoreVertical,
  Maximize2,
  MapPin,
  GripVertical,
  FileSpreadsheet,
  FileText,
  Building2,
  Route as RouteIcon,
} from "lucide-react";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";

// ─── CHECKPOINT ITEM TYPE & INITIAL DATA ────────────────────────────────────────
export interface CheckpointItem {
  id: string;
  type: "start" | "stop" | "end";
  location: string;
  lat: number;
  lng: number;
  allocatedEmployees: number;
  returnPoint: boolean;
  estimatedReachTime: string;
  haltMinutes: number;
}

const INITIAL_CHECKPOINTS: CheckpointItem[] = [
  {
    id: "cp-1",
    type: "start",
    location: "Central Fleet Depot, Gate 1",
    lat: 19.076,
    lng: 72.8777,
    allocatedEmployees: 0,
    returnPoint: false,
    estimatedReachTime: "12:00 PM",
    haltMinutes: 0,
  },
  {
    id: "cp-2",
    type: "stop",
    location: "Metro Station Hub, East Exit",
    lat: 19.1136,
    lng: 72.8697,
    allocatedEmployees: 4,
    returnPoint: false,
    estimatedReachTime: "12:20 PM",
    haltMinutes: 5,
  },
  {
    id: "cp-3",
    type: "end",
    location: "Corporate Tech Park, Tower B",
    lat: 19.1663,
    lng: 72.9526,
    allocatedEmployees: 0,
    returnPoint: false,
    estimatedReachTime: "12:45 PM",
    haltMinutes: 0,
  },
];

// ─── TRIP PLAN LIST ITEM TYPE & MOCK DATA ───────────────────────────────────────
export interface TripPlanItem {
  id: string;
  company: string;
  branch: string;
  tripType: "Pickup" | "Drop";
  tripName: string;
  tripCreationType: "Manual" | "Bulk";
  vehicle: string;
  scheduleType: string;
  repeatSchedule: "Daily" | "Weekly" | "Monthly";
  validFrom: string;
  validTo: string;
  checkpointsCount: number;
  createdBy: string;
  createdDate: string;
}

export const INITIAL_TRIP_PLANS: TripPlanItem[] = [
  {
    id: "tp-1",
    company: "ETSCompany",
    branch: "ETSCompany",
    tripType: "Pickup",
    tripName: "Morning Shift Pickup - Route 1",
    tripCreationType: "Manual",
    vehicle: "MH 15 KL 6455 (14 Seater)",
    scheduleType: "Relative",
    repeatSchedule: "Daily",
    validFrom: "20-11-2026",
    validTo: "20-11-2026",
    checkpointsCount: 3,
    createdBy: "Super Admin",
    createdDate: "20-11-2026 10:30 AM",
  },
  {
    id: "tp-2",
    company: "CommuteX",
    branch: "Corporate HQ",
    tripType: "Drop",
    tripName: "Evening Shift Drop - Route 2",
    tripCreationType: "Manual",
    vehicle: "KA 01 MJ 9921 (22 Seater)",
    scheduleType: "Fixed",
    repeatSchedule: "Daily",
    validFrom: "22-11-2026",
    validTo: "22-11-2026",
    checkpointsCount: 4,
    createdBy: "Priya Test",
    createdDate: "22-11-2026 02:15 PM",
  },
  {
    id: "tp-3",
    company: "Acme Logistics",
    branch: "North Hub",
    tripType: "Pickup",
    tripName: "General Shift Pickup - Route 3",
    tripCreationType: "Manual",
    vehicle: "DL 04 AB 1234 (7 Seater)",
    scheduleType: "Relative",
    repeatSchedule: "Weekly",
    validFrom: "24-11-2026",
    validTo: "24-11-2026",
    checkpointsCount: 3,
    createdBy: "Demo Admin",
    createdDate: "24-11-2026 05:00 PM",
  },
  {
    id: "tp-4",
    company: "MetroTransit",
    branch: "South Branch",
    tripType: "Pickup",
    tripName: "Metro Hub Morning Route",
    tripCreationType: "Manual",
    vehicle: "GJ 01 XY 8890 (32 Seater)",
    scheduleType: "Relative",
    repeatSchedule: "Daily",
    validFrom: "25-11-2026",
    validTo: "25-11-2026",
    checkpointsCount: 5,
    createdBy: "Abhishek Nair",
    createdDate: "25-11-2026 09:40 AM",
  },
  {
    id: "tp-5",
    company: "ETSCompany",
    branch: "Corporate HQ",
    tripType: "Drop",
    tripName: "Night Shift Drop - Tech Park",
    tripCreationType: "Bulk",
    vehicle: "MH 15 KL 6455 (14 Seater)",
    scheduleType: "Relative",
    repeatSchedule: "Daily",
    validFrom: "26-11-2026",
    validTo: "26-11-2026",
    checkpointsCount: 4,
    createdBy: "Shifa Ajmeri",
    createdDate: "26-11-2026 04:20 PM",
  },
];

export const DEFAULT_TRIP_PLAN_COLUMNS: ColumnConfigItem[] = [
  { id: "company", label: "COMPANY", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "branch", label: "BRANCH", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "tripType", label: "TRIP TYPE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "tripName", label: "TRIP NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "tripCreationType", label: "CREATION TYPE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "vehicle", label: "VEHICLE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "scheduleType", label: "SCHEDULE TYPE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "repeatSchedule", label: "REPEAT SCHEDULE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "validFrom", label: "VALID FROM", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "checkpointsCount", label: "CHECKPOINTS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
  { id: "createdBy", label: "CREATED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 10 },
  { id: "createdDate", label: "CREATED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 11 },
];

const COMPANY_OPTIONS = ["ETSCompany", "CommuteX", "Acme Logistics", "MetroTransit"];
const BRANCH_OPTIONS = ["ETSCompany", "Corporate HQ", "North Hub", "South Branch"];
const VEHICLE_OPTIONS = [
  "Select",
  "MH 15 KL 6455 (14 Seater)",
  "KA 01 MJ 9921 (22 Seater)",
  "DL 04 AB 1234 (7 Seater)",
  "GJ 01 XY 8890 (32 Seater)",
];
const SCHEDULE_TYPES = ["Relative", "Fixed", "On-Demand"];
const PAGE_SIZES = [20, 50, 100, 200];

function IconButton({
  label,
  onClick,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className={cn(
              "toolbar-icon-btn inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95 group border-0 bg-transparent",
              className
            )}
          >
            {children}
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function TripSchedulePage() {
  // ─── TABLE VIEW STATES ────────────────────────────────────────────────
  const [tripPlans, setTripPlans] = useState<TripPlanItem[]>(INITIAL_TRIP_PLANS);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [isFavorite, setIsFavorite] = useState(false);
  const [sortField, setSortField] = useState<string>("company");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);

  // Column settings
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: DEFAULT_TRIP_PLAN_COLUMNS,
  });

  // ─── SIDE DRAWER STATES (Matching Configuration Screen Panel) ─────────
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);

  // Form inputs inside Drawer (Matching Screenshot Image 4)
  const [company, setCompany] = useState("ETSCompany");
  const [branch, setBranch] = useState("ETSCompany");
  const [tripType, setTripType] = useState<"Pickup" | "Drop">("Pickup");
  const [tripName, setTripName] = useState("Morning Shift Pickup - Route 1");
  const [tripCreationType, setTripCreationType] = useState<"Manual" | "Bulk">("Manual");
  const [considerTripWithRoute, setConsiderTripWithRoute] = useState(false);
  const [vehicle, setVehicle] = useState("Select");
  const [scheduleType, setScheduleType] = useState("Relative");
  const [repeatSchedule, setRepeatSchedule] = useState<"Daily" | "Weekly" | "Monthly">("Daily");
  const [validFrom, setValidFrom] = useState("2026-11-20");
  const [validTo, setValidTo] = useState("2026-11-20");
  const [pickupFromTime, setPickupFromTime] = useState("12:15 PM");
  const [pickupToTime, setPickupToTime] = useState("12:20 PM");
  const [startEndTime, setStartEndTime] = useState("20-11-2026 12:00PM - 20-11-2026 12:00PM");
  const [routeTolerance, setRouteTolerance] = useState("50");
  const [bufferTime, setBufferTime] = useState("5");
  const [forceCloseDuration, setForceCloseDuration] = useState("01:00");
  const [requireOtp, setRequireOtp] = useState(false);

  // Checkpoints & Map
  const [checkpoints, setCheckpoints] = useState<CheckpointItem[]>(INITIAL_CHECKPOINTS);
  const [selectedCheckpointId, setSelectedCheckpointId] = useState<string | null>(null);

  // Bottom collapsible drawer inside the Map
  const [isTableCollapsed, setIsTableCollapsed] = useState(false);
  const [tableHeight, setTableHeight] = useState<number>(240);
  const isResizingTableRef = useRef(false);
  const resizeStartYRef = useRef(0);
  const resizeStartHeightRef = useRef(240);

  // Leaflet Map Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  // ─── INITIALIZE MAP WHEN DRAWER OPENS ─────────────────────────────────
  useEffect(() => {
    if (!drawerOpen) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersLayerRef.current = null;
        polylineRef.current = null;
      }
      return;
    }

    // Short delay to ensure DOM node in the drawer aside is mounted
    const timer = setTimeout(() => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [19.12, 72.9],
        zoom: 11,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        subdomains: "abc",
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }, 150);

    return () => clearTimeout(timer);
  }, [drawerOpen]);

  // ─── UPDATE MARKERS & ROUTE LINE ON MAP ──────────────────────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const latLngs: L.LatLngExpression[] = [];

    checkpoints.forEach((cp, idx) => {
      latLngs.push([cp.lat, cp.lng]);

      const isStart = cp.type === "start";
      const isEnd = cp.type === "end";
      const isSelected = cp.id === selectedCheckpointId;

      let badgeBg = "#0089FF";
      let badgeText = String(idx + 1);
      const labelText = cp.location;

      if (isStart) {
        badgeBg = "#16A34A";
        badgeText = "🚩";
      } else if (isEnd) {
        badgeBg = "#EF4444";
        badgeText = "🏁";
      }

      const markerHtml = `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: ${
          isSelected ? "scale(1.15)" : "scale(1)"
        }; transition: transform 0.15s ease;">
          <div style="background: ${badgeBg}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; box-shadow: 0 3px 8px rgba(0,0,0,0.3); border: 2px solid white;">
            ${badgeText}
          </div>
          <div style="background: white; color: #0F172A; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.2); margin-top: 4px; border: 1px solid #DFE3EB;">
            ${labelText.length > 20 ? labelText.slice(0, 18) + "..." : labelText}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: "custom-trip-marker",
        iconSize: [36, 48],
        iconAnchor: [18, 24],
      });

      const marker = L.marker([cp.lat, cp.lng], { icon: customIcon }).addTo(markersLayer);

      marker.on("click", () => {
        setSelectedCheckpointId(cp.id);
        map.flyTo([cp.lat, cp.lng], 13, { duration: 0.8 });
      });
    });

    if (latLngs.length > 1) {
      polylineRef.current = L.polyline(latLngs, {
        color: "#0089FF",
        weight: 3.5,
        opacity: 0.85,
        dashArray: "6, 8",
        lineCap: "round",
      }).addTo(map);

      if (!selectedCheckpointId) {
        map.fitBounds(L.latLngBounds(latLngs), { padding: [50, 50] });
      }
    }
  }, [checkpoints, selectedCheckpointId, drawerOpen]);

  // Invalidate map size on collapsible panel toggle or height change
  useEffect(() => {
    const timer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [isTableCollapsed, tableHeight]);

  // Resizing Checkpoints Panel
  const handleStartResizeTable = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingTableRef.current = true;
    resizeStartYRef.current = e.clientY;
    resizeStartHeightRef.current = tableHeight;
    setIsTableCollapsed(false);

    const handleMouseMove = (moveEvt: MouseEvent) => {
      if (!isResizingTableRef.current) return;
      const deltaY = resizeStartYRef.current - moveEvt.clientY;
      const newHeight = Math.max(160, Math.min(window.innerHeight - 200, resizeStartHeightRef.current + deltaY));
      setTableHeight(newHeight);
    };

    const handleMouseUp = () => {
      isResizingTableRef.current = false;
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // ─── ACTIONS ──────────────────────────────────────────────────────────
  const handleOpenAdd = () => {
    setEditingTripId(null);
    setCompany("ETSCompany");
    setBranch("ETSCompany");
    setTripType("Pickup");
    setTripName("");
    setTripCreationType("Manual");
    setConsiderTripWithRoute(false);
    setVehicle("Select");
    setScheduleType("Relative");
    setRepeatSchedule("Daily");
    setValidFrom("2026-11-20");
    setValidTo("2026-11-20");
    setPickupFromTime("12:15 PM");
    setPickupToTime("12:20 PM");
    setStartEndTime("20-11-2026 12:00PM - 20-11-2026 12:00PM");
    setRouteTolerance("50");
    setBufferTime("5");
    setForceCloseDuration("01:00");
    setRequireOtp(false);
    setCheckpoints(INITIAL_CHECKPOINTS);
    setSelectedCheckpointId(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (item: TripPlanItem) => {
    setEditingTripId(item.id);
    setCompany(item.company);
    setBranch(item.branch);
    setTripType(item.tripType);
    setTripName(item.tripName);
    setTripCreationType(item.tripCreationType);
    setVehicle(item.vehicle);
    setScheduleType(item.scheduleType);
    setRepeatSchedule(item.repeatSchedule);
    setValidFrom(item.validFrom);
    setValidTo(item.validTo);
    setDrawerOpen(true);
  };

  const handleCopy = (item: TripPlanItem) => {
    const copyItem: TripPlanItem = {
      ...item,
      id: `tp-${Date.now()}`,
      tripName: `${item.tripName} (Copy)`,
      createdDate: new Date().toLocaleDateString("en-GB"),
    };
    setTripPlans((prev) => [copyItem, ...prev]);
    toast.success(`Copied "${item.tripName}"`);
  };

  const handleDelete = (id: string) => {
    setTripPlans((prev) => prev.filter((p) => p.id !== id));
    toast.success("Trip Planning record deleted");
  };

  const handleReset = () => {
    setCompany("ETSCompany");
    setBranch("ETSCompany");
    setTripType("Pickup");
    setTripName("Morning Shift Pickup - Route 1");
    setTripCreationType("Manual");
    setConsiderTripWithRoute(false);
    setVehicle("Select");
    setScheduleType("Relative");
    setRepeatSchedule("Daily");
    setValidFrom("2026-11-20");
    setValidTo("2026-11-20");
    setPickupFromTime("12:15 PM");
    setPickupToTime("12:20 PM");
    setStartEndTime("20-11-2026 12:00PM - 20-11-2026 12:00PM");
    setRouteTolerance("50");
    setBufferTime("5");
    setForceCloseDuration("01:00");
    setRequireOtp(false);
    setCheckpoints(INITIAL_CHECKPOINTS);
    setSelectedCheckpointId(null);
    toast.info("Form reset to default values");
  };

  const handleSave = () => {
    if (!tripName.trim()) {
      toast.error("Please enter a Trip Name");
      return;
    }

    if (editingTripId) {
      setTripPlans((prev) =>
        prev.map((t) =>
          t.id === editingTripId
            ? {
                ...t,
                company,
                branch,
                tripType,
                tripName,
                tripCreationType,
                vehicle,
                scheduleType,
                repeatSchedule,
                validFrom,
                validTo,
                checkpointsCount: checkpoints.length,
              }
            : t
        )
      );
      toast.success("Trip Schedule updated successfully!");
    } else {
      const newPlan: TripPlanItem = {
        id: `tp-${Date.now()}`,
        company,
        branch,
        tripType,
        tripName,
        tripCreationType,
        vehicle,
        scheduleType,
        repeatSchedule,
        validFrom,
        validTo,
        checkpointsCount: checkpoints.length,
        createdBy: "Admin",
        createdDate: new Date().toLocaleDateString("en-GB") + " 10:00 AM",
      };
      setTripPlans((prev) => [newPlan, ...prev]);
      toast.success("Trip Schedule created successfully!");
    }
    setDrawerOpen(false);
  };

  const handleAddCheckpoint = () => {
    const newId = `cp-${Date.now()}`;
    const newCheckpoint: CheckpointItem = {
      id: newId,
      type: "stop",
      location: `New Stop Location #${checkpoints.length}`,
      lat: 19.14 + (Math.random() - 0.5) * 0.05,
      lng: 72.9 + (Math.random() - 0.5) * 0.05,
      allocatedEmployees: 0,
      returnPoint: false,
      estimatedReachTime: "12:30 PM",
      haltMinutes: 5,
    };
    // Insert before end point if exists
    const endIndex = checkpoints.findIndex((cp) => cp.type === "end");
    if (endIndex >= 0) {
      const updated = [...checkpoints];
      updated.splice(endIndex, 0, newCheckpoint);
      setCheckpoints(updated);
    } else {
      setCheckpoints([...checkpoints, newCheckpoint]);
    }
    toast.success("Added new checkpoint stop");
  };

  const handleDeleteCheckpoint = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (checkpoints.length <= 2) {
      toast.error("Trip must have at least a start and an end checkpoint");
      return;
    }
    setCheckpoints(checkpoints.filter((cp) => cp.id !== id));
    toast.info("Checkpoint removed");
  };

  const handleFitBounds = () => {
    if (!mapInstanceRef.current || checkpoints.length === 0) return;
    const latLngs = checkpoints.map((cp) => [cp.lat, cp.lng] as L.LatLngTuple);
    mapInstanceRef.current.fitBounds(L.latLngBounds(latLngs), { padding: [50, 50] });
  };

  // ─── FILTER & SORT TABLE ROWS ─────────────────────────────────────────
  const filteredPlans = useMemo(() => {
    return tripPlans.filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      if (searchField === "company") return p.company.toLowerCase().includes(q);
      if (searchField === "branch") return p.branch.toLowerCase().includes(q);
      if (searchField === "tripName") return p.tripName.toLowerCase().includes(q);
      return (
        p.company.toLowerCase().includes(q) ||
        p.branch.toLowerCase().includes(q) ||
        p.tripName.toLowerCase().includes(q) ||
        p.vehicle.toLowerCase().includes(q)
      );
    });
  }, [tripPlans, searchQuery, searchField]);

  const sortedPlans = useMemo(() => {
    return [...filteredPlans].sort((a, b) => {
      const valA = (a as any)[sortField] ?? "";
      const valB = (b as any)[sortField] ?? "";
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredPlans, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedPlans.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedPlans.slice(start, start + pageSize);
  }, [sortedPlans, currentPage, pageSize]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // ─── TOOLBAR ACTIONS ──────────────────────────────────────────────────
  const toolbarActions = (
    <div className="flex items-center gap-2 select-none">
      {/* Search Bar with Field Selector */}
      <div className="flex items-center rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs h-8">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-full items-center gap-1.5 border-r border-[#DFE3EB] dark:border-slate-800 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <span>{searchField === "all" ? "All fields" : searchField}</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40 select-none">
            <DropdownMenuItem onClick={() => setSearchField("all")}>All fields</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("company")}>Company</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("branch")}>Branch</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("tripName")}>Trip Name</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative flex items-center h-full">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search in all fields..."
            className="h-full w-48 sm:w-56 bg-transparent pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
              className="absolute right-2 p-0.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* + Trip Planning Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Trip Planning</span>
      </button>

      {/* Column Settings Button */}
      <IconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
        <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 stroke-[2.2]" />
      </IconButton>

      {/* Three Dots Overlay Menu (Upload Excel & Office Import) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="toolbar-icon-btn inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
            title="More Options"
          >
            <MoreVertical className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 stroke-[2.2]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 select-none">
          <DropdownMenuItem
            onClick={() => toast.success("Upload Excel initiated")}
            className="flex items-center gap-2 cursor-pointer text-xs py-2 font-medium"
          >
            <FileSpreadsheet className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            <span>Upload Excel</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => toast.success("Office import initiated")}
            className="flex items-center gap-2 cursor-pointer text-xs py-2 font-medium"
          >
            <Building2 className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            <span>Office import</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px]">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
        {/* ─── HEADER BAR ─── */}
        <div className="relative z-20 flex min-h-[52px] items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-2 select-none shrink-0 border-b border-[#DFE3EB] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Star
                className={cn(
                  "h-5 w-5 transition-colors",
                  isFavorite ? "fill-amber-400 text-amber-400" : "text-slate-400 stroke-[2]"
                )}
              />
            </button>
            <h1 className="text-[20px] font-semibold text-slate-900 dark:text-white tracking-tight">
              Trip Planning
            </h1>
          </div>
          {toolbarActions}
        </div>

        {/* ─── TABLE VIEWPORT ─── */}
        <div className="relative flex-1 min-h-0 overflow-auto custom-scrollbar select-none">
          <table className="w-full text-left text-xs whitespace-nowrap border-collapse">
            <thead>
              <tr className="border-b border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/80 sticky top-0 z-10 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3.5 w-12 text-center">#</th>
                <th
                  onClick={() => handleSort("company")}
                  className="py-2.5 px-3.5 cursor-pointer hover:text-foreground"
                >
                  <div className="flex items-center gap-1">
                    <span>COMPANY</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("branch")}
                  className="py-2.5 px-3.5 cursor-pointer hover:text-foreground"
                >
                  <div className="flex items-center gap-1">
                    <span>BRANCH</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th className="py-2.5 px-3.5 text-center">TRIP TYPE</th>
                <th
                  onClick={() => handleSort("tripName")}
                  className="py-2.5 px-3.5 cursor-pointer hover:text-foreground"
                >
                  <div className="flex items-center gap-1">
                    <span>NAME</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </div>
                </th>
                <th className="py-2.5 px-3.5 text-center">CREATION TYPE</th>
                <th className="py-2.5 px-3.5">VEHICLE</th>
                <th className="py-2.5 px-3.5 text-center">SCHEDULE TYPE</th>
                <th className="py-2.5 px-3.5 text-center">REPEAT</th>
                <th className="py-2.5 px-3.5 text-center">VALID FROM</th>
                <th className="py-2.5 px-3.5 text-center">CHECKPOINTS</th>
                <th className="py-2.5 px-3.5 text-right w-24">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE3EB]/70 dark:divide-slate-800/70 font-medium text-slate-700 dark:text-slate-300">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-muted-foreground">
                    No trip planning records found.
                  </td>
                </tr>
              ) : (
                pageRows.map((plan, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={plan.id}
                      onDoubleClick={() => handleOpenEdit(plan)}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                    >
                      <td className="py-2.5 px-3.5 text-center font-mono text-[11px] text-muted-foreground">
                        {globalIdx}
                      </td>
                      <td className="py-2.5 px-3.5 font-semibold text-[#0089FF] hover:underline">
                        {plan.company}
                      </td>
                      <td className="py-2.5 px-3.5">{plan.branch}</td>
                      <td className="py-2.5 px-3.5 text-center">
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            plan.tripType === "Pickup"
                              ? "bg-blue-100 text-[#0089FF] dark:bg-blue-950/70 dark:text-blue-300"
                              : "bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300"
                          )}
                        >
                          {plan.tripType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white">
                        {plan.tripName}
                      </td>
                      <td className="py-2.5 px-3.5 text-center">
                        <span className="text-[11px] text-muted-foreground font-mono">
                          {plan.tripCreationType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5">{plan.vehicle}</td>
                      <td className="py-2.5 px-3.5 text-center">{plan.scheduleType}</td>
                      <td className="py-2.5 px-3.5 text-center">{plan.repeatSchedule}</td>
                      <td className="py-2.5 px-3.5 text-center font-mono text-[11px]">
                        {plan.validFrom}
                      </td>
                      <td className="py-2.5 px-3.5 text-center font-semibold text-slate-800 dark:text-slate-200">
                        {plan.checkpointsCount}
                      </td>
                      <td className="py-2.5 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Edit"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEdit(plan);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-[#0089FF] hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Copy"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(plan);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(plan.id);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ─── FOOTER PAGINATION BAR (Matching Reference Image 2) ─── */}
        <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
        <footer className="flex h-11 items-center justify-between px-5 bg-white dark:bg-slate-900 shrink-0 select-none">
          <div className="flex items-center min-w-[140px]">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {filteredPlans.length === 0
                ? "0 records"
                : `${(currentPage - 1) * pageSize + 1}-${Math.min(
                    currentPage * pageSize,
                    filteredPlans.length
                  )} of ${filteredPlans.length} records`}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer px-1.5 py-1 rounded"
            >
              <ChevronLeft className="h-3.5 w-3.5 stroke-[2.2]" />
              <span>Prev</span>
            </button>

            <div className="flex items-center gap-0.5 sm:gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={cn(
                    "h-6 min-w-[24px] px-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center",
                    p === currentPage
                      ? "border border-slate-400 dark:border-slate-500 bg-transparent text-slate-900 dark:text-white font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer px-1.5 py-1 rounded"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5 stroke-[2.2]" />
            </button>

            <div className="ml-1 sm:ml-2">
              <Popover open={pageSizeOpen} onOpenChange={setPageSizeOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white cursor-pointer px-1.5 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <span>{pageSize} per page</span>
                    <ChevronDown
                      className={cn(
                        "h-3 w-3 opacity-60 transition-transform",
                        pageSizeOpen && "rotate-180"
                      )}
                    />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="center"
                  sideOffset={6}
                  className="w-32 p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg select-none z-50"
                >
                  {PAGE_SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setPageSize(s);
                        setCurrentPage(1);
                        setPageSizeOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-2.5 py-1.5 text-xs rounded-sm cursor-pointer transition-colors text-left",
                        pageSize === s
                          ? "bg-muted font-semibold text-foreground"
                          : "text-foreground hover:bg-muted/80 font-medium"
                      )}
                    >
                      <span>{s} per page</span>
                      {pageSize === s && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Square Border Framed Refresh Button */}
            <button
              type="button"
              onClick={() => toast.success("Refreshed")}
              title="Refresh"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
            </button>

            {/* Download Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" />
                  <span>Download</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 select-none">
                <DropdownMenuItem onClick={() => toast.success("Downloaded CSV")}>
                  <FileText className="mr-2 h-3.5 w-3.5 text-emerald-500" />
                  <span>Download CSV</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.success("Downloaded Excel")}>
                  <FileSpreadsheet className="mr-2 h-3.5 w-3.5 text-blue-500" />
                  <span>Download Excel</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </footer>
      </div>

      {/* ─── SIDE DRAWER FOR TRIP PLANNING DETAIL (Matching Configuration Screen Panel) ─── */}
      <div
        className={cn(
          "fixed inset-0 top-[45px] z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300",
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={cn(
          "fixed right-0 top-[45px] bottom-0 z-50 flex w-[94vw] max-w-[1750px] min-w-[760px] flex-col border-l border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl transition-all duration-300 ease-out select-none",
          drawerOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
        )}
      >
        {/* Header Bar: Clean Title & Close Button (No Chevron Ahead of Title) */}
        <header className="flex h-13 items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 px-6 bg-white dark:bg-slate-900 shrink-0">
          <h2 className="text-[18px] font-semibold tracking-tight text-slate-900 dark:text-white">
            {editingTripId ? "Edit Trip Planning" : "Trip Planning Detail"}
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Body: Left Form Panel + Right Full-bleed Map & Checkpoints Drawer */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Form Column */}
          <div className="w-[360px] xl:w-[380px] shrink-0 border-r border-[#DFE3EB] dark:border-slate-800 flex flex-col h-full bg-white dark:bg-slate-900">
            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-5 py-4 space-y-3.5 text-xs">
              {/* 1. Company */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Company <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <SelectDropdown
                  value={company}
                  options={COMPANY_OPTIONS}
                  onChange={setCompany}
                  placeholder="Select Company"
                  triggerClassName="h-8 text-xs px-2.5"
                />
              </div>

              {/* 2. Branch */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Branch <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <SelectDropdown
                  value={branch}
                  options={BRANCH_OPTIONS}
                  onChange={setBranch}
                  placeholder="Select Branch"
                  triggerClassName="h-8 text-xs px-2.5"
                />
              </div>

              {/* 3. Trip Type (Joined Button Group) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Trip Type
                </label>
                <div className="inline-flex w-full rounded-md shadow-2xs" role="group">
                  <button
                    type="button"
                    onClick={() => setTripType("Pickup")}
                    className={cn(
                      "flex-1 h-7.5 px-3 text-xs font-semibold rounded-l-md border transition-all cursor-pointer flex items-center justify-center",
                      tripType === "Pickup"
                        ? "bg-[#0089FF] text-white border-[#0089FF] z-10 shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium"
                    )}
                  >
                    Pickup
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripType("Drop")}
                    className={cn(
                      "flex-1 h-7.5 px-3 text-xs font-semibold rounded-r-md border -ml-px transition-all cursor-pointer flex items-center justify-center",
                      tripType === "Drop"
                        ? "bg-[#0089FF] text-white border-[#0089FF] z-10 shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium"
                    )}
                  >
                    Drop
                  </button>
                </div>
              </div>

              {/* 4. Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Name <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  placeholder="Enter trip name"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground placeholder:text-slate-400 focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                />
              </div>

              {/* 5. Trip Creation Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Trip Creation Type
                </label>
                <SelectDropdown
                  value={tripCreationType}
                  options={["Manual", "Bulk Upload"]}
                  onChange={(val) => setTripCreationType(val === "Bulk Upload" ? "Bulk" : "Manual")}
                  triggerClassName="h-8 text-xs px-2.5"
                />
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-normal leading-tight">
                  Add checkpoint or Employee details on screen or use bulk upload sheet
                </p>
                <div className="inline-flex w-full rounded-md shadow-2xs pt-0.5" role="group">
                  <button
                    type="button"
                    onClick={() => setTripCreationType("Manual")}
                    className={cn(
                      "flex-1 h-7.5 px-3 text-xs font-semibold rounded-l-md border transition-all cursor-pointer flex items-center justify-center",
                      tripCreationType === "Manual"
                        ? "bg-[#0089FF] text-white border-[#0089FF] z-10 shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium"
                    )}
                  >
                    Manual
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripCreationType("Bulk")}
                    className={cn(
                      "flex-1 h-7.5 px-3 text-xs font-semibold rounded-r-md border -ml-px transition-all cursor-pointer flex items-center justify-center",
                      tripCreationType === "Bulk"
                        ? "bg-[#0089FF] text-white border-[#0089FF] z-10 shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium"
                    )}
                  >
                    Bulk
                  </button>
                </div>
              </div>

              {/* 6. Consider Trip with Route Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={considerTripWithRoute}
                  onChange={(e) => setConsiderTripWithRoute(e.target.checked)}
                  className="accent-[#0089FF] h-4 w-4 rounded border-[#DFE3EB] cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Consider Trip with Route
                </span>
              </label>

              {/* 7. Vehicle */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Vehicle
                </label>
                <SelectDropdown
                  value={vehicle}
                  options={VEHICLE_OPTIONS}
                  onChange={setVehicle}
                  placeholder="Select Vehicle"
                  triggerClassName="h-8 text-xs px-2.5"
                />
                <p className="text-[10px] text-red-500 font-medium leading-tight">
                  Only vehicles with available seat capacity are shown.
                </p>
              </div>

              {/* 8. Schedule Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Schedule Type
                </label>
                <SelectDropdown
                  value={scheduleType}
                  options={SCHEDULE_TYPES}
                  onChange={setScheduleType}
                  placeholder="Select Schedule Type"
                  triggerClassName="h-8 text-xs px-2.5"
                />
              </div>

              {/* 9. Repeat Schedule */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Repeat Schedule
                </label>
                <div className="inline-flex w-full rounded-md shadow-2xs" role="group">
                  {(["Daily", "Weekly", "Monthly"] as const).map((r, i) => {
                    const isActive = repeatSchedule === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRepeatSchedule(r)}
                        className={cn(
                          "flex-1 h-7.5 px-2 text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center",
                          i > 0 && "-ml-px",
                          i === 0 && "rounded-l-md",
                          i === 2 && "rounded-r-md",
                          isActive
                            ? "bg-[#0089FF] text-white border-[#0089FF] z-10 shadow-xs"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#DFE3EB] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium"
                        )}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 10. Valid From */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Valid From
                </label>
                <input
                  type="date"
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium cursor-pointer"
                />
              </div>

              {/* 11. Valid To */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Valid To
                </label>
                <input
                  type="date"
                  value={validTo}
                  onChange={(e) => setValidTo(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium cursor-pointer"
                />
              </div>

              {/* 12. Pickup Window (From - To) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pickup
                </label>
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    value={pickupFromTime}
                    onChange={(e) => setPickupFromTime(e.target.value)}
                    placeholder="12:15 PM"
                    className="h-8 flex-1 min-w-0 w-0 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-foreground text-center focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium shrink-0 px-0.5">
                    To
                  </span>
                  <input
                    type="text"
                    value={pickupToTime}
                    onChange={(e) => setPickupToTime(e.target.value)}
                    placeholder="12:20 PM"
                    className="h-8 flex-1 min-w-0 w-0 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-xs text-foreground text-center focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                  />
                </div>
              </div>

              {/* 13. Start - End Time */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Start - End Time
                </label>
                <input
                  type="text"
                  value={startEndTime}
                  onChange={(e) => setStartEndTime(e.target.value)}
                  placeholder="20-11-2026 12:00PM - 20-11-2026 12:00PM"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                />
              </div>

              {/* 14. Route Tolerance */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Route Tolerance (meter)
                </label>
                <input
                  type="number"
                  value={routeTolerance}
                  onChange={(e) => setRouteTolerance(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                />
              </div>

              {/* 15. Trip start buffer time */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Trip start buffer time(minutes)
                </label>
                <input
                  type="number"
                  value={bufferTime}
                  onChange={(e) => setBufferTime(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                />
              </div>

              {/* 16. Force Close Duration */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Force Close Duration
                </label>
                <input
                  type="text"
                  value={forceCloseDuration}
                  onChange={(e) => setForceCloseDuration(e.target.value)}
                  placeholder="01:00"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs text-foreground focus:border-[#0089FF] focus:outline-none shadow-2xs font-medium"
                />
              </div>

              {/* 17. Require OTP Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={requireOtp}
                  onChange={(e) => setRequireOtp(e.target.checked)}
                  className="accent-[#0089FF] h-4 w-4 rounded border-[#DFE3EB] cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Require OTP for Boarding
                </span>
              </label>
            </div>

            {/* Bottom Form Footer (Matching Trakzee 2.0 Standard: Save, Reset, Cancel) */}
            <div className="flex h-12 items-center justify-start gap-2.5 px-4 bg-white dark:bg-slate-900 border-t border-[#DFE3EB] dark:border-slate-800 shrink-0 select-none">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-4.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Save</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all cursor-pointer active:scale-98"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-8 items-center justify-center rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all ml-auto cursor-pointer active:scale-98"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Right Main Area (Leaflet Interactive Map + Bottom Collapsible Checkpoints Panel) */}
          <div className="flex-1 min-w-0 flex flex-col relative overflow-hidden bg-slate-100 dark:bg-slate-950">
            {/* Leaflet Map Canvas */}
            <div className="flex-1 w-full h-full relative">
              <div ref={mapContainerRef} className="w-full h-full z-0" />

              {/* Floating Map Controls on Top Right */}
              <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1.5">
                <div className="bg-white dark:bg-slate-900 rounded-md shadow-md border border-[#DFE3EB] dark:border-slate-800 flex flex-col overflow-hidden">
                  <button
                    type="button"
                    onClick={() => mapInstanceRef.current?.zoomIn()}
                    className="w-7.5 h-7.5 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-[#DFE3EB] dark:border-slate-800 font-bold text-sm cursor-pointer"
                    title="Zoom In"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => mapInstanceRef.current?.zoomOut()}
                    className="w-7.5 h-7.5 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm cursor-pointer"
                    title="Zoom Out"
                  >
                    −
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleFitBounds}
                  className="w-7.5 h-7.5 bg-white dark:bg-slate-900 rounded-md shadow-md border border-[#DFE3EB] dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Fit Route Bounds"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Collapsible Checkpoints Panel (Matching Image 4) */}
            <div
              style={{
                height: isTableCollapsed ? "42px" : `${tableHeight}px`,
              }}
              className="absolute bottom-2.5 left-2.5 right-2.5 z-40 pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-[#DFE3EB] dark:border-slate-800 rounded-2xl shadow-2xl transition-[height] duration-150 flex flex-col select-none overflow-hidden"
            >
              {/* Top Edge Drag Handle Line */}
              <div
                onMouseDown={handleStartResizeTable}
                className="absolute -top-1.5 left-0 right-0 h-3 cursor-ns-resize flex items-center justify-center group z-50"
                title="Drag up/down to adjust panel height"
              >
                <div className="w-12 h-1 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-[#0089FF] group-hover:w-20 transition-all shadow-xs" />
              </div>

              {/* Checkpoints Header Toolbar */}
              <div className="h-10 px-3 flex items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 shrink-0 gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Checkpoints
                  </span>

                  <button
                    type="button"
                    onClick={handleAddCheckpoint}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-50 text-[#0089FF] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer shadow-2xs"
                    title="Add Checkpoint Stop"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Stop</span>
                  </button>
                </div>

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setIsTableCollapsed((prev) => !prev)}
                    className="h-7 w-7 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-slate-100/90 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-[#0089FF] flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-2xs"
                    title={isTableCollapsed ? "Expand Data Panel" : "Collapse to Tab Bar"}
                  >
                    <ChevronUp
                      className={cn(
                        "h-4 w-4 transition-transform duration-200 stroke-[2.5]",
                        !isTableCollapsed && "rotate-180"
                      )}
                    />
                  </button>
                </div>
              </div>

              {/* Checkpoints Table Content with Tooltip on Hover for Delete */}
              {!isTableCollapsed && (
                <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar p-2">
                  <table className="w-full text-left text-xs whitespace-nowrap border-collapse">
                    <thead>
                      <tr className="border-b border-[#DFE3EB] dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/90 text-[11px] font-bold text-slate-600 dark:text-slate-300 select-none sticky top-0 z-10">
                        <th className="py-2.5 px-3.5 w-16">Index</th>
                        <th className="py-2.5 px-3.5">Location</th>
                        <th className="py-2.5 px-3.5 w-36 text-center">Allocated Employees</th>
                        <th className="py-2.5 px-3.5 w-28 text-center">Return Point</th>
                        <th className="py-2.5 px-3.5 w-36 text-center">Estimated Reach Time</th>
                        <th className="py-2.5 px-3.5 w-24 text-center">Halt</th>
                        <th className="py-2.5 px-3.5 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFE3EB]/60 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                      {checkpoints.map((cp, idx) => {
                        const isStart = cp.type === "start";
                        const isEnd = cp.type === "end";
                        const isSelected = cp.id === selectedCheckpointId;

                        return (
                          <tr
                            key={cp.id}
                            onClick={() => {
                              setSelectedCheckpointId(cp.id);
                              mapInstanceRef.current?.flyTo([cp.lat, cp.lng], 13, { duration: 0.6 });
                            }}
                            className={cn(
                              "cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50",
                              isSelected && "bg-blue-50/60 dark:bg-blue-900/20"
                            )}
                          >
                            <td className="py-2.5 px-3.5">
                              <div className="flex items-center gap-1.5">
                                <GripVertical className="h-3 w-3 text-slate-400 cursor-grab shrink-0" />
                                {isStart ? (
                                  <span className="text-xs shrink-0" title="Start Point">
                                    🚩
                                  </span>
                                ) : isEnd ? (
                                  <span className="text-xs shrink-0" title="End Point">
                                    🏁
                                  </span>
                                ) : (
                                  <span className="w-5 h-5 rounded-full bg-blue-100 text-[#0089FF] dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                                    {idx + 1}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-2.5 px-3.5">
                              <span className="font-semibold text-slate-900 dark:text-white hover:text-[#0089FF] transition-colors">
                                {cp.location}
                              </span>
                            </td>

                            <td className="py-2.5 px-3.5 text-center">
                              <span className="font-semibold text-[#0089FF]">
                                {cp.allocatedEmployees}
                              </span>
                            </td>

                            <td className="py-2.5 px-3.5 text-center">
                              <input
                                type="checkbox"
                                checked={cp.returnPoint}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  const checked = e.target.checked;
                                  setCheckpoints((prev) =>
                                    prev.map((c) =>
                                      c.id === cp.id ? { ...c, returnPoint: checked } : c
                                    )
                                  );
                                }}
                                className="accent-[#0089FF] h-4 w-4 rounded border-[#DFE3EB] cursor-pointer"
                              />
                            </td>

                            <td className="py-2.5 px-3.5 text-center font-mono text-[11px]">
                              {cp.estimatedReachTime}
                            </td>

                            <td className="py-2.5 px-3.5 text-center">
                              {cp.haltMinutes > 0 ? `${cp.haltMinutes} min` : "—"}
                            </td>

                            <td className="py-2.5 px-3.5 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {!isStart && !isEnd && (
                                  <TooltipProvider delayDuration={150}>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <button
                                          type="button"
                                          onClick={(e) => handleDeleteCheckpoint(cp.id, e)}
                                          className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                          title="Delete stop"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </TooltipTrigger>
                                      <TooltipContent side="top" className="text-xs">
                                        Delete stop
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* ─── COLUMN CONFIG MODAL ─── */}
      <ColumnConfigModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        settings={columnSettings}
        onSave={(newSettings) => {
          setColumnSettings(newSettings);
          setColumnModalOpen(false);
          toast.success("Column settings updated");
        }}
        defaultColumns={DEFAULT_TRIP_PLAN_COLUMNS}
        title="Trip Planning Columns Settings"
      />
    </div>
  );
}
