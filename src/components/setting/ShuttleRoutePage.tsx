import React, { useState, useMemo } from "react";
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
  Navigation,
  FileSpreadsheet,
  FileText,
  Building2,
} from "lucide-react";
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
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { cn } from "@/lib/utils";
import { useLayoutMode } from "@/lib/useLayoutMode";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import { ShuttleDetailMap, type ShuttleMapStop } from "./ShuttleDetailMap";
import { Clock } from "lucide-react";

const ALL_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

export const AVAILABLE_ROUTE_STOPS: ShuttleMapStop[] = [
  { id: "s-1", name: "Abhva Circle", lat: 21.1049, lng: 72.7538, time: "09:00 AM", day: "Day 1" },
  { id: "s-2", name: "Bhimpor Chokdi", lat: 21.0968, lng: 72.733, time: "09:15 AM", day: "Day 1" },
  { id: "s-3", name: "Dumas Road", lat: 21.118, lng: 72.744, time: "09:30 AM", day: "Day 1" },
  { id: "s-4", name: "Surat Airport Gate", lat: 21.1141, lng: 72.7418, time: "09:45 AM", day: "Day 1" },
];

const PAGE_SIZES = [20, 50, 100, 200];

function IconButton({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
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
            disabled={disabled}
            className={cn(
              "toolbar-icon-btn inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-800 disabled:cursor-not-allowed group border-0 bg-transparent",
              className
            )}
          >
            {children}
          </button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export type ShuttleRouteItem = {
  id: string;
  company: string;
  routeCode: string;
  routeName: string;
  path: string;
  shiftType: "Login" | "Logout";
  shiftTime: string;
  operatingDays: string;
  capacity: number;
  allowedWaitlist: number;
  totalShuttleStops: number;
  createdBy: string;
};

export const INITIAL_SHUTTLE_ROUTES: ShuttleRouteItem[] = [
  { id: "sr-1", company: "Bighit", routeCode: "1306", routeName: "Home", path: "test", shiftType: "Logout", shiftTime: "19:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday", capacity: 20, allowedWaitlist: 0, totalShuttleStops: 4, createdBy: "Shifa Ajmeri" },
  { id: "sr-2", company: "Bighit", routeCode: "6767", routeName: "night", path: "path3", shiftType: "Login", shiftTime: "20:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday", capacity: 42, allowedWaitlist: 0, totalShuttleStops: 4, createdBy: "Shifa Ajmeri" },
  { id: "sr-3", company: "Bighit", routeCode: "8990", routeName: "night2", path: "path1", shiftType: "Login", shiftTime: "20:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday", capacity: 20, allowedWaitlist: 0, totalShuttleStops: 4, createdBy: "Shifa Ajmeri" },
  { id: "sr-4", company: "Bighit", routeCode: "129", routeName: "route1", path: "path1", shiftType: "Login", shiftTime: "04:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday", capacity: 10, allowedWaitlist: 0, totalShuttleStops: 2, createdBy: "Shifa Ajmeri" },
  { id: "sr-5", company: "Bighit", routeCode: "34", routeName: "route2", path: "path2", shiftType: "Logout", shiftTime: "15:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday", capacity: 20, allowedWaitlist: 0, totalShuttleStops: 2, createdBy: "Shifa Ajmeri" },
  { id: "sr-6", company: "Bighit", routeCode: "8989", routeName: "route3", path: "path1", shiftType: "Login", shiftTime: "04:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", capacity: 40, allowedWaitlist: 0, totalShuttleStops: 2, createdBy: "Shifa Ajmeri" },
  { id: "sr-7", company: "Bighit", routeCode: "676767", routeName: "saturday logout", path: "saturday", shiftType: "Logout", shiftTime: "15:35", operatingDays: "Saturday", capacity: 40, allowedWaitlist: 0, totalShuttleStops: 3, createdBy: "Shifa Ajmeri" },
  { id: "sr-8", company: "Bighit", routeCode: "678", routeName: "test", path: "path1", shiftType: "Login", shiftTime: "04:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", capacity: 20, allowedWaitlist: 0, totalShuttleStops: 4, createdBy: "Shifa Ajmeri" },
  { id: "sr-9", company: "CommuteX", routeCode: "Bng01", routeName: "Bng Route 1", path: "Bng Path", shiftType: "Login", shiftTime: "10:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 20, allowedWaitlist: 0, totalShuttleStops: 3, createdBy: "Priya Test" },
  { id: "sr-10", company: "CommuteX", routeCode: "Bng02", routeName: "Bng Route 2", path: "Bng Path 2", shiftType: "Logout", shiftTime: "17:30", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 25, allowedWaitlist: 0, totalShuttleStops: 3, createdBy: "Priya Test" },
  { id: "sr-11", company: "CommuteX", routeCode: "CMXR001", routeName: "Early Morning Route", path: "CMX Thane Path 1", shiftType: "Login", shiftTime: "08:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 25, allowedWaitlist: 0, totalShuttleStops: 5, createdBy: "Priya Test" },
  { id: "sr-12", company: "CommuteX", routeCode: "CMXR002", routeName: "Evening Route", path: "CMX Thane Path 2", shiftType: "Logout", shiftTime: "17:30", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 25, allowedWaitlist: 0, totalShuttleStops: 5, createdBy: "Priya Test" },
  { id: "sr-13", company: "CommuteX", routeCode: "CMXR003", routeName: "Late Evening Route", path: "CMX Thane Path 2", shiftType: "Logout", shiftTime: "18:30", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 25, allowedWaitlist: 0, totalShuttleStops: 5, createdBy: "Priya Test" },
  { id: "sr-14", company: "CommuteX", routeCode: "CMXR004", routeName: "Night Route", path: "CMX Thane Path 2", shiftType: "Logout", shiftTime: "19:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 25, allowedWaitlist: 0, totalShuttleStops: 5, createdBy: "Priya Test" },
  { id: "sr-15", company: "CommuteX", routeCode: "Test001", routeName: "Test Route 01", path: "CMX Thane Path 2", shiftType: "Logout", shiftTime: "17:30", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday", capacity: 30, allowedWaitlist: 0, totalShuttleStops: 5, createdBy: "Priya Test" },
  { id: "sr-16", company: "ETSCompany", routeCode: "CityCenterToOffice01", routeName: "City Center To Office 01", path: "City Centre to Office", shiftType: "Login", shiftTime: "18:00", operatingDays: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", capacity: 5, allowedWaitlist: 0, totalShuttleStops: 12, createdBy: "Super Admin" },
];

export const DEFAULT_SHUTTLE_ROUTE_COLUMNS: ColumnConfigItem[] = [
  { id: "company", label: "COMPANY", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "routeCode", label: "ROUTE CODE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "routeName", label: "ROUTE NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "path", label: "PATH", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "shiftType", label: "SHIFT TYPE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "shiftTime", label: "SHIFT TIME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "operatingDays", label: "OPERATING DAYS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "capacity", label: "CAPACITY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "allowedWaitlist", label: "ALLOWED WAITLIST", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "totalShuttleStops", label: "TOTAL SHUTTLE STOPS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
  { id: "createdBy", label: "CREATED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 10 },
];

export function ShuttleRoutePage() {
  const { isSingle } = useLayoutMode();
  const [routes, setRoutes] = useState<ShuttleRouteItem[]>(INITIAL_SHUTTLE_ROUTES);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const [sortField, setSortField] = useState<keyof ShuttleRouteItem>("company");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isFavorite, setIsFavorite] = useState(false);

  // Column Configuration Modal
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: DEFAULT_SHUTTLE_ROUTE_COLUMNS,
    frozenColumnsCount: 1,
  });

  // Add / Edit Side Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<ShuttleRouteItem | null>(null);

  // Form Fields (Image 3: Shuttle Route Detail)
  const [formCompany, setFormCompany] = useState("autosrcompany");
  const [formPath, setFormPath] = useState("CMX Thane Path 1");
  const [formRouteCode, setFormRouteCode] = useState("");
  const [formRouteName, setFormRouteName] = useState("");
  const [formShiftType, setFormShiftType] = useState<"Login" | "Logout">("Login");
  const [formShiftName, setFormShiftName] = useState("Morning Shift (09:00)");
  const [selectedDays, setSelectedDays] = useState<string[]>(["MON", "TUE", "WED", "THU", "FRI"]);
  const [formCapacity, setFormCapacity] = useState("20");
  const [formDistance, setFormDistance] = useState("15.2");
  const [routeStops, setRouteStops] = useState<ShuttleMapStop[]>(AVAILABLE_ROUTE_STOPS);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAutoFillTimes = () => {
    setRouteStops((prev) =>
      prev.map((s, idx) => ({
        ...s,
        day: s.day || "Day 1",
        time: `09:${String(idx * 15).padStart(2, "0")} AM`,
      }))
    );
    toast.success("Auto-filled stop arrival times");
  };

  const handleReset = () => {
    setFormRouteCode("");
    setFormRouteName("");
    setFormCapacity("20");
    setFormDistance("15.2");
    setSelectedDays(["MON", "TUE", "WED", "THU", "FRI"]);
  };

  const activeColumns = useMemo(
    () => columnSettings.columns.filter((c) => c.showable && !c.isGroupHeader),
    [columnSettings]
  );

  const handleOpenAdd = () => {
    setEditingRoute(null);
    setFormCompany("autosrcompany");
    setFormPath("CMX Thane Path 1");
    setFormRouteCode("");
    setFormRouteName("");
    setFormShiftType("Login");
    setFormShiftName("Morning Shift (09:00)");
    setFormCapacity("20");
    setFormDistance("15.2");
    setSelectedDays(["MON", "TUE", "WED", "THU", "FRI"]);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (rt: ShuttleRouteItem) => {
    setEditingRoute(rt);
    setFormCompany(rt.company);
    setFormRouteCode(rt.routeCode);
    setFormRouteName(rt.routeName);
    setFormPath(rt.path);
    setFormShiftType(rt.shiftType);
    setFormShiftName("Morning Shift (09:00)");
    setFormCapacity(rt.capacity.toString());
    setFormDistance("15.2");
    setSelectedDays(["MON", "TUE", "WED", "THU", "FRI"]);
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    setRoutes((prev) => prev.filter((r) => r.id !== id));
    toast.success("Shuttle Route deleted successfully");
  };

  const handleCopy = (rt: ShuttleRouteItem) => {
    const newRt: ShuttleRouteItem = {
      ...rt,
      id: `sr-${Date.now()}`,
      routeCode: `${rt.routeCode}-C`,
      routeName: `${rt.routeName} (Copy)`,
    };
    setRoutes((prev) => [newRt, ...prev]);
    toast.success(`Copied ${rt.routeName}`);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formRouteCode.trim() || !formRouteName.trim()) {
      toast.error("Please enter Route Code and Route Name");
      return;
    }

    const daysStr = selectedDays.join(", ");

    if (editingRoute) {
      setRoutes((prev) =>
        prev.map((r) =>
          r.id === editingRoute.id
            ? {
                ...r,
                company: formCompany,
                routeCode: formRouteCode,
                routeName: formRouteName,
                path: formPath,
                shiftType: formShiftType,
                shiftTime: "09:00",
                capacity: parseInt(formCapacity, 10) || 20,
                allowedWaitlist: 0,
                totalShuttleStops: routeStops.length,
                operatingDays: daysStr || "Monday, Tuesday, Wednesday, Thursday, Friday",
              }
            : r
        )
      );
      toast.success("Shuttle Route updated successfully");
    } else {
      const newRt: ShuttleRouteItem = {
        id: `sr-${Date.now()}`,
        company: formCompany,
        routeCode: formRouteCode,
        routeName: formRouteName,
        path: formPath,
        shiftType: formShiftType,
        shiftTime: "09:00",
        operatingDays: daysStr || "Monday, Tuesday, Wednesday, Thursday, Friday",
        capacity: parseInt(formCapacity, 10) || 20,
        allowedWaitlist: 0,
        totalShuttleStops: routeStops.length,
        createdBy: "Admin",
      };
      setRoutes((prev) => [newRt, ...prev]);
      toast.success("Shuttle Route created successfully");
    }
    setDrawerOpen(false);
  };

  const handleSort = (fieldId: string) => {
    const f = fieldId as keyof ShuttleRouteItem;
    if (sortField === f) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(f);
      setSortDirection("asc");
    }
  };

  const filteredRoutes = useMemo(() => {
    return routes.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      if (searchField === "company") return r.company.toLowerCase().includes(q);
      if (searchField === "routeCode") return r.routeCode.toLowerCase().includes(q);
      if (searchField === "routeName") return r.routeName.toLowerCase().includes(q);
      return (
        r.company.toLowerCase().includes(q) ||
        r.routeCode.toLowerCase().includes(q) ||
        r.routeName.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q) ||
        r.shiftType.toLowerCase().includes(q) ||
        r.shiftTime.includes(q) ||
        r.createdBy.toLowerCase().includes(q)
      );
    });
  }, [routes, searchQuery, searchField]);

  const sortedRoutes = useMemo(() => {
    return [...filteredRoutes].sort((a, b) => {
      const valA = a[sortField] ?? "";
      const valB = b[sortField] ?? "";
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredRoutes, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRoutes.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRoutes.slice(start, start + pageSize);
  }, [sortedRoutes, currentPage, pageSize]);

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
            <DropdownMenuItem onClick={() => setSearchField("routeCode")}>Route Code</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("routeName")}>Route Name</DropdownMenuItem>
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

      {/* + Shuttle Route Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Shuttle Route</span>
      </button>

      {/* Column Settings Button */}
      <IconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
        <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 stroke-[2.2]" />
      </IconButton>

      {/* Three Dots Overlay Menu (Image 4: Upload Excel & Office Import) */}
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
        {/* Header Bar */}
        <div className="relative z-20 flex min-h-[52px] items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-2 select-none shrink-0 border-b border-[#DFE3EB] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Star className={cn("h-5 w-5 transition-colors", isFavorite ? "fill-amber-400 text-amber-400" : "text-slate-400 stroke-[2]")} />
            </button>
            <h1 className="text-[20px] font-semibold text-slate-900 dark:text-white tracking-tight">
              Shuttle Route
            </h1>
          </div>
          {toolbarActions}
        </div>

        {/* Table Viewport */}
        <div className="relative flex-1 min-h-0 overflow-auto custom-scrollbar select-none">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-20 border-b border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
              <tr className="h-10">
                <th className="w-12 px-3 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0 bg-white dark:bg-slate-900">
                  #
                </th>
                {activeColumns.map((col) => {
                  const isSorted = sortField === col.id;
                  return (
                    <th
                      key={col.id}
                      onClick={() => handleSort(col.id)}
                      className="px-3.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap bg-white dark:bg-slate-900 cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col.label}</span>
                        <span className="opacity-60">
                          {isSorted ? (
                            sortDirection === "asc" ? (
                              <ChevronUp className="h-3.5 w-3.5 text-[#0089FF]" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-[#0089FF]" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3" />
                          )}
                        </span>
                      </div>
                    </th>
                  );
                })}
                <th className="sticky right-0 z-30 w-24 px-3 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-900 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)]">
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 font-medium">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={activeColumns.length + 2} className="h-44 text-center text-xs text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Navigation className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <span>No shuttle routes found matching your criteria</span>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((rt, index) => {
                  const globalIdx = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={rt.id}
                      onDoubleClick={() => handleOpenEdit(rt)}
                      className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    >
                      <td className="w-12 px-3 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {globalIdx}
                      </td>
                      {activeColumns.map((col) => {
                        if (col.id === "company") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-[#0089FF] hover:underline font-semibold">
                              {rt.company}
                            </td>
                          );
                        }
                        if (col.id === "routeCode") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {rt.routeCode}
                            </td>
                          );
                        }
                        if (col.id === "routeName") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-900 dark:text-slate-100 font-semibold">
                              {rt.routeName}
                            </td>
                          );
                        }
                        if (col.id === "shiftType") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap">
                              <span
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold",
                                  rt.shiftType === "Login"
                                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                                    : "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                                )}
                              >
                                {rt.shiftType}
                              </span>
                            </td>
                          );
                        }
                        if (col.id === "capacity" || col.id === "allowedWaitlist" || col.id === "totalShuttleStops") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-center font-mono">
                              {rt[col.id as keyof ShuttleRouteItem]}
                            </td>
                          );
                        }
                        const val = rt[col.id as keyof ShuttleRouteItem] || "--";
                        return (
                          <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-700 dark:text-slate-300">
                            {val}
                          </td>
                        );
                      })}
                      <td className="sticky right-0 z-10 px-3 py-2 text-center bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/50 transition-colors shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)] shrink-0">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            title="Edit"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEdit(rt);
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
                              handleCopy(rt);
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
                              handleDelete(rt.id);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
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

        {/* Divider */}
        <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

        {/* Pagination Footer */}
        <footer className="flex h-11 items-center justify-between px-5 bg-white dark:bg-slate-900 shrink-0 select-none">
          <div className="flex items-center min-w-[140px]">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
              {filteredRoutes.length === 0
                ? "0 records"
                : `${(currentPage - 1) * pageSize + 1}-${Math.min(currentPage * pageSize, filteredRoutes.length)} of ${filteredRoutes.length} records`}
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
                    <ChevronDown className={cn("h-3 w-3 opacity-60 transition-transform", pageSizeOpen && "rotate-180")} />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="center" sideOffset={6} className="w-32 p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg select-none z-50">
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
                        pageSize === s ? "bg-muted font-semibold text-foreground" : "text-foreground hover:bg-muted/80 font-medium"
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
            <button
              type="button"
              onClick={() => toast.success("Refreshed")}
              title="Refresh"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
            </button>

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

      {/* Add / Edit Shuttle Route Drawer (Matching Reference Image 3) */}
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
        {/* Header Bar */}
        <header className="flex h-13 items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 px-6 bg-white dark:bg-slate-900 shrink-0">
          <h2 className="text-[18px] font-semibold tracking-tight text-slate-900 dark:text-white">
            Shuttle Route Detail
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Body: Left Form Panel + Right Full-bleed Map */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Form Column */}
          <div className="w-[360px] xl:w-[380px] shrink-0 border-r border-[#DFE3EB] dark:border-slate-800 flex flex-col h-full bg-white dark:bg-slate-900">
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 space-y-4 text-xs">
              {/* Company * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Company <span className="text-red-500 font-bold">*</span>
                </label>
                <SelectDropdown
                  value={formCompany}
                  options={["autosrcompany", "Bharat Transport Co.", "Bighit", "CommuteX", "ETSCompany", "Uffizio Group"]}
                  onChange={setFormCompany}
                  placeholder="Select Company"
                />
              </div>

              {/* Shuttle Path * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Shuttle Path <span className="text-red-500 font-bold">*</span>
                </label>
                <SelectDropdown
                  value={formPath}
                  options={["CMX Thane Path 1", "Path 1", "Path 2", "Bng Path", "City Centre to Office"]}
                  onChange={setFormPath}
                  placeholder="Select Shuttle Path"
                />
              </div>

              {/* Route Code * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Route Code <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formRouteCode}
                  onChange={(e) => setFormRouteCode(e.target.value)}
                  placeholder="Enter Route Code"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-mono font-medium"
                />
              </div>

              {/* Route Name * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Route Name <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formRouteName}
                  onChange={(e) => setFormRouteName(e.target.value)}
                  placeholder="Enter Route Name"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </div>

              {/* Shift Type * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Shift Type <span className="text-red-500 font-bold">*</span>
                </label>
                <SelectDropdown
                  value={formShiftType}
                  options={["Login", "Logout"]}
                  onChange={(val) => setFormShiftType(val as "Login" | "Logout")}
                  placeholder="Select Shift Type"
                />
              </div>

              {/* Shift Name * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Shift Name <span className="text-red-500 font-bold">*</span>
                </label>
                <SelectDropdown
                  value={formShiftName}
                  options={["Morning Shift (09:00)", "General Shift (10:00)", "Evening Shift (17:30)", "Night Shift (20:00)"]}
                  onChange={setFormShiftName}
                  placeholder="Select Shift Name"
                />
              </div>

              {/* Operating Days * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Operating Days <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="flex items-center gap-1 flex-wrap">
                  {ALL_DAYS.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={cn(
                          "px-2 py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer",
                          active
                            ? "bg-[#0089FF] text-white border-[#0089FF] shadow-xs"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-[#DFE3EB] dark:border-slate-800 hover:border-slate-400"
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Capacity * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Capacity <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="number"
                  required
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(e.target.value)}
                  placeholder="Enter Capacity"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-mono font-medium"
                />
              </div>

              {/* Reference Distance (km) * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Reference Distance (km) <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={formDistance}
                    onChange={(e) => setFormDistance(e.target.value)}
                    placeholder="Enter Reference Distance (km)"
                    className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 pl-3 pr-9 text-xs text-foreground font-mono font-medium shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20"
                  />
                  <span className="absolute right-3 text-xs text-muted-foreground pointer-events-none font-medium">km</span>
                </div>
              </div>

              {/* Shuttle Stops Section (Matching Reference Images 2 & 3) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Shuttle Stops
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoFillTimes}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0089FF] hover:underline cursor-pointer"
                  >
                    <Clock className="h-3 w-3" />
                    <span>Auto-fill Times</span>
                  </button>
                </div>

                {/* Table Header matching Image 3: # | SHUTTLE POINT / OFFICE | DAY | ETA */}
                <div className="rounded-md border border-[#DFE3EB] dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="grid grid-cols-[28px_1fr_64px_74px] items-center px-2 py-1.5 bg-slate-100/80 dark:bg-slate-800 border-b border-[#DFE3EB] dark:border-slate-700 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <span className="text-center">#</span>
                    <span>SHUTTLE POINT / OFFICE</span>
                    <span className="text-center">DAY</span>
                    <span className="text-center">ETA</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {routeStops.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        Select a shuttle path to load its stops.
                      </div>
                    ) : (
                      routeStops.map((stop, idx) => (
                        <div
                          key={stop.id}
                          className="grid grid-cols-[28px_1fr_64px_74px] items-center p-1.5 gap-1.5 bg-white dark:bg-slate-900"
                        >
                          <span className="h-5 w-5 rounded-full bg-[#0089FF]/10 text-[#0089FF] text-[10px] font-bold flex items-center justify-center shrink-0 mx-auto">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-medium text-foreground truncate" title={stop.name}>
                            {stop.name}
                          </span>
                          <input
                            type="text"
                            value={stop.day || "Day 1"}
                            onChange={(e) => {
                              const val = e.target.value;
                              setRouteStops((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, day: val } : s))
                              );
                            }}
                            placeholder="Day 1"
                            className="h-7 w-full rounded border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 px-1 text-center text-[11px] font-medium"
                          />
                          <input
                            type="text"
                            value={stop.time || "09:00 AM"}
                            onChange={(e) => {
                              const val = e.target.value;
                              setRouteStops((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, time: val } : s))
                              );
                            }}
                            className="h-7 w-full rounded border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 px-1 text-center text-[11px] font-mono font-medium"
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Action Buttons at bottom of left form */}
            <div className="p-4 border-t border-[#DFE3EB] dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={() => handleSave()}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Right Map Column (100% full bleed, zero padding, zero margin) */}
          <div className="flex-1 h-full min-h-0 relative overflow-hidden p-0 m-0 bg-slate-100 dark:bg-slate-950">
            <ShuttleDetailMap mode="route" stops={routeStops} />
          </div>
        </div>
      </aside>

      {/* Column Config Modal */}
      <ColumnConfigModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        settings={columnSettings}
        onSave={(newSettings) => {
          setColumnSettings(newSettings);
          setColumnModalOpen(false);
          toast.success("Column settings updated");
        }}
        defaultColumns={DEFAULT_SHUTTLE_ROUTE_COLUMNS}
        title="Shuttle Route Columns Settings"
      />
    </div>
  );
}
