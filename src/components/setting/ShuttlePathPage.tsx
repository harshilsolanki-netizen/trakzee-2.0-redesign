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
  Building2,
  GripVertical,
  Route as RouteIcon,
  FileSpreadsheet,
  FileText,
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

export const AVAILABLE_PATH_STOPS = [
  { name: "AUTODESK (Office)", lat: 20.612, lng: 72.932 },
  { name: "Shuttle point 1", lat: 20.594, lng: 72.915 },
  { name: "Shuttle Point 2", lat: 20.601, lng: 72.928 },
  { name: "Abhva Circle", lat: 21.1049, lng: 72.7538 },
  { name: "Bhimpor Chokdi", lat: 21.0968, lng: 72.733 },
  { name: "Dumas Road", lat: 21.118, lng: 72.744 },
  { name: "Dungri Chokadi", lat: 20.682075, lng: 72.960559 },
  { name: "Magdalla Port Road", lat: 21.1275, lng: 72.7312 },
  { name: "Surat Airport Gate", lat: 21.1141, lng: 72.7418 },
  { name: "Ring Road Stop", lat: 21.1702, lng: 72.8311 },
  { name: "Uffizio (Office)", lat: 20.5842, lng: 72.8386 },
  { name: "BH101-Bharat Office", lat: 21.1162, lng: 72.7417 },
  { name: "Thane", lat: 19.2183, lng: 72.9781 },
  { name: "CMX Banglore", lat: 12.9716, lng: 77.5946 },
  { name: "Chowk Bazaar", lat: 21.1996, lng: 72.8205 },
];

// ─── Custom Floating Searchable Dropdown with + Add Shuttle Point (Matching Reference Screenshot) ───
function ShuttlePointSelect({
  value,
  options,
  onChange,
  placeholder = "-- Select a shuttle point or office --",
}: {
  value: string;
  options: { name: string; lat: number; lng: number }[];
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter((o) => o.name.toLowerCase().includes(q));
  }, [options, search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-8 w-full items-center justify-between rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 text-xs text-foreground shadow-2xs hover:border-[#0089FF]/60 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-medium text-left cursor-pointer",
            open && "border-[#0089FF] ring-2 ring-[#0089FF]/20"
          )}
        >
          <span className={cn("truncate", !value && "text-muted-foreground/60 italic font-normal")}>
            {value || placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-muted-foreground shrink-0 transition-transform duration-200 ml-1.5",
              open && "rotate-180 text-[#0089FF]"
            )}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[300px] p-2 rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl z-[9999] select-none"
      >
        {/* Search Input matching Reference Screenshot */}
        <div className="relative flex items-center mb-1.5">
          <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            autoFocus
            className="h-8 w-full rounded-md border border-[#0089FF] bg-white dark:bg-slate-900 pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-[#0089FF] font-medium"
          />
        </div>

        {/* Options List */}
        <div className="max-h-48 overflow-y-auto space-y-0.5 custom-scrollbar pr-0.5 text-xs">
          {filtered.map((opt) => (
            <button
              key={opt.name}
              type="button"
              onClick={() => {
                onChange(opt.name);
                setOpen(false);
                setSearch("");
              }}
              className={cn(
                "flex w-full items-center justify-between px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer",
                value === opt.name
                  ? "bg-[#0089FF]/10 text-[#0089FF] font-semibold"
                  : "text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              )}
            >
              <span className="truncate">{opt.name}</span>
              {value === opt.name && <Check className="h-3.5 w-3.5 text-[#0089FF] shrink-0 stroke-[2.5]" />}
            </button>
          ))}

          {filtered.length === 0 && (
            <div className="py-3 text-center text-xs text-muted-foreground italic">
              No matching shuttle points
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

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

export type ShuttlePathItem = {
  id: string;
  company: string;
  pathName: string;
  shiftType: "Login" | "Logout";
  startPoint: string;
  endPoint: string;
  totalShuttlePoints: number;
  createdBy: string;
  createdDate: string;
  modifiedBy: string;
  modifiedDate: string;
};

export const INITIAL_SHUTTLE_PATHS: ShuttlePathItem[] = [
  { id: "sp-1", company: "Bharat Transport Co.", pathName: "Path 1", shiftType: "Logout", startPoint: "BH101-Bharat Office", endPoint: "Bhimpor Chokdi", totalShuttlePoints: 4, createdBy: "Demo Admin", createdDate: "24-11-2026 03:25:37 PM", modifiedBy: "--", modifiedDate: "24-11-2026 03:25:37 PM" },
  { id: "sp-2", company: "Bharat Transport Co.", pathName: "Path 2", shiftType: "Logout", startPoint: "BH101-Bharat Office", endPoint: "Abhva Circle", totalShuttlePoints: 4, createdBy: "Demo Admin", createdDate: "24-11-2026 04:16:58 PM", modifiedBy: "--", modifiedDate: "24-11-2026 04:16:58 PM" },
  { id: "sp-3", company: "Bighit", pathName: "path1", shiftType: "Login", startPoint: "point1", endPoint: "bangtang", totalShuttlePoints: 4, createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 05:58:51 PM", modifiedBy: "Shifa Ajmeri", modifiedDate: "26-11-2026 05:55:05 PM" },
  { id: "sp-4", company: "Bighit", pathName: "path2", shiftType: "Logout", startPoint: "bangtang", endPoint: "point1", totalShuttlePoints: 2, createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 05:59:47 PM", modifiedBy: "Shifa Ajmeri", modifiedDate: "24-11-2026 05:59:58 PM" },
  { id: "sp-5", company: "Bighit", pathName: "path3", shiftType: "Login", startPoint: "point1", endPoint: "bangtang", totalShuttlePoints: 4, createdBy: "Shifa Ajmeri", createdDate: "25-11-2026 06:07:13 PM", modifiedBy: "--", modifiedDate: "25-11-2026 06:07:13 PM" },
  { id: "sp-6", company: "Bighit", pathName: "saturday", shiftType: "Logout", startPoint: "Uffizio (Office)", endPoint: "home", totalShuttlePoints: 3, createdBy: "Shifa Ajmeri", createdDate: "28-11-2026 01:40:52 PM", modifiedBy: "Shifa Ajmeri", modifiedDate: "28-11-2026 01:43:16 PM" },
  { id: "sp-7", company: "Bighit", pathName: "test", shiftType: "Logout", startPoint: "Uffizio (Office)", endPoint: "home", totalShuttlePoints: 4, createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:35:07 PM", modifiedBy: "--", modifiedDate: "26-11-2026 05:35:06 PM" },
  { id: "sp-8", company: "CommuteX", pathName: "Bng Path", shiftType: "Login", startPoint: "Bng P1", endPoint: "CMX02-CMX Banglore", totalShuttlePoints: 3, createdBy: "Priya Test", createdDate: "26-11-2026 06:20:46 PM", modifiedBy: "--", modifiedDate: "26-11-2026 06:20:45 PM" },
  { id: "sp-9", company: "CommuteX", pathName: "Bng Path 2", shiftType: "Logout", startPoint: "CMX02-CMX Banglore", endPoint: "Bng P1", totalShuttlePoints: 3, createdBy: "Priya Test", createdDate: "26-11-2026 06:21:12 PM", modifiedBy: "--", modifiedDate: "26-11-2026 06:21:11 PM" },
  { id: "sp-10", company: "CommuteX", pathName: "CMX Thane Path 1", shiftType: "Login", startPoint: "CMX P1", endPoint: "Thane", totalShuttlePoints: 5, createdBy: "Priya Test", createdDate: "26-11-2026 01:15:44 PM", modifiedBy: "Priya Test", modifiedDate: "26-11-2026 01:18:01 PM" },
  { id: "sp-11", company: "CommuteX", pathName: "CMX Thane Path 2", shiftType: "Logout", startPoint: "Thane", endPoint: "CMX P1", totalShuttlePoints: 5, createdBy: "Priya Test", createdDate: "26-11-2026 01:16:18 PM", modifiedBy: "Priya Test", modifiedDate: "26-11-2026 01:18:06 PM" },
  { id: "sp-12", company: "ETSCompany", pathName: "City Centre to Office", shiftType: "Login", startPoint: "Chowk Bazaar", endPoint: "RIC001-RIO", totalShuttlePoints: 12, createdBy: "Super Admin", createdDate: "24-11-2026 01:22:31 PM", modifiedBy: "--", modifiedDate: "24-11-2026 01:22:31 PM" },
  { id: "sp-13", company: "ETSCompany", pathName: "Dumas Logout Path", shiftType: "Logout", startPoint: "Dumas Office", endPoint: "Dumas Point 1", totalShuttlePoints: 5, createdBy: "Super Admin", createdDate: "26-11-2026 10:28:43 AM", modifiedBy: "Super Admin", modifiedDate: "26-11-2026 01:28:57 PM" },
  { id: "sp-14", company: "ETSCompany", pathName: "Dumas Path 01", shiftType: "Login", startPoint: "Dumas Point 1", endPoint: "Dumas Office", totalShuttlePoints: 5, createdBy: "Super Admin", createdDate: "24-11-2026 07:15:12 PM", modifiedBy: "Super Admin", modifiedDate: "27-11-2026 10:34:19 AM" },
  { id: "sp-15", company: "ETSCompany", pathName: "Office to Dumas Vesu", shiftType: "Logout", startPoint: "RIC001-RIO", endPoint: "City Light", totalShuttlePoints: 11, createdBy: "Super Admin", createdDate: "24-11-2026 01:17:59 PM", modifiedBy: "--", modifiedDate: "24-11-2026 01:17:58 PM" },
  { id: "sp-16", company: "ETSCompany", pathName: "Office to Udhna Sachin", shiftType: "Logout", startPoint: "RIC001-RIO", endPoint: "Limbayat", totalShuttlePoints: 11, createdBy: "Super Admin", createdDate: "24-11-2026 01:21:10 PM", modifiedBy: "--", modifiedDate: "24-11-2026 01:21:09 PM" },
  { id: "sp-17", company: "ETSCompany", pathName: "Rander Pal to Office", shiftType: "Login", startPoint: "Amroli", endPoint: "RIO001-RIO", totalShuttlePoints: 11, createdBy: "Super Admin", createdDate: "24-11-2026 01:15:12 PM", modifiedBy: "Super Admin", modifiedDate: "24-11-2026 06:57:19 PM" },
  { id: "sp-18", company: "ETSCompany", pathName: "Sachin to Rio Empire via Dumas", shiftType: "Login", startPoint: "Sachin GIDC", endPoint: "RIC001-RIO", totalShuttlePoints: 9, createdBy: "Super Admin", createdDate: "25-11-2026 11:25:17 AM", modifiedBy: "Super Admin", modifiedDate: "25-11-2026 11:29:09 AM" },
];

export const DEFAULT_SHUTTLE_PATH_COLUMNS: ColumnConfigItem[] = [
  { id: "company", label: "COMPANY", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "pathName", label: "PATH NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "shiftType", label: "SHIFT TYPE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "startPoint", label: "START POINT", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "endPoint", label: "END POINT", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "totalShuttlePoints", label: "TOTAL SHUTTLE POINTS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "createdBy", label: "CREATED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "createdDate", label: "CREATED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "modifiedBy", label: "MODIFIED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "modifiedDate", label: "MODIFIED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
];

export function ShuttlePathPage() {
  const { isSingle } = useLayoutMode();
  const [paths, setPaths] = useState<ShuttlePathItem[]>(INITIAL_SHUTTLE_PATHS);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const [sortField, setSortField] = useState<keyof ShuttlePathItem>("company");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isFavorite, setIsFavorite] = useState(false);

  // Column Configuration Modal
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: DEFAULT_SHUTTLE_PATH_COLUMNS,
    frozenColumnsCount: 1,
  });

  // Add / Edit Side Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPath, setEditingPath] = useState<ShuttlePathItem | null>(null);

  // Form Fields (Image 2: Shuttle Path Detail)
  const [formCompany, setFormCompany] = useState("autosrcompany");
  const [formPathName, setFormPathName] = useState("");
  const [formShiftType, setFormShiftType] = useState<"Login" | "Logout">("Login");
  const [formStops, setFormStops] = useState<string[]>(["AUTODESK (Office)", "Dumas Road"]);
  const [formDistance, setFormDistance] = useState("14.5");
  const [availableStops, setAvailableStops] = useState(AVAILABLE_PATH_STOPS);

  // Drag and drop state for reordering stops (matching Reference Screenshot)
  const [draggedStopIndex, setDraggedStopIndex] = useState<number | null>(null);
  const [dragOverStopIndex, setDragOverStopIndex] = useState<number | null>(null);

  const handleReorderStops = (fromIdx: number, toIdx: number) => {
    setFormStops((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, moved);
      return updated;
    });
    toast.success("Stop reordered");
  };

  const mapStops: ShuttleMapStop[] = useMemo(() => {
    return formStops.map((stopName, idx) => {
      const match = availableStops.find((p) => p.name === stopName);
      return {
        id: `stop-${idx}`,
        name: stopName || `Stop ${idx + 1}`,
        lat: match ? match.lat : 21.1049 + idx * 0.015,
        lng: match ? match.lng : 72.7538 + idx * 0.015,
      };
    });
  }, [formStops, availableStops]);

  const handleRemoveStop = (idx: number) => {
    if (formStops.length <= 1) {
      toast.error("At least 1 stop is required");
      return;
    }
    setFormStops((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStopChange = (idx: number, val: string) => {
    setFormStops((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
  };

  const handleReset = () => {
    setFormPathName("");
    setFormStops(["AUTODESK (Office)", "Dumas Road"]);
    setFormDistance("14.5");
  };

  const activeColumns = useMemo(
    () => columnSettings.columns.filter((c) => c.showable && !c.isGroupHeader),
    [columnSettings]
  );

  const handleOpenAdd = () => {
    setEditingPath(null);
    setFormCompany("autosrcompany");
    setFormPathName("");
    setFormShiftType("Login");
    setFormStops(["Abhva Circle", "Dumas Road"]);
    setFormDistance("14.5");
    setDrawerOpen(true);
  };

  const handleOpenEdit = (pt: ShuttlePathItem) => {
    setEditingPath(pt);
    setFormCompany(pt.company);
    setFormPathName(pt.pathName);
    setFormShiftType(pt.shiftType);
    setFormStops([pt.startPoint, pt.endPoint]);
    setFormDistance("14.5");
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    setPaths((prev) => prev.filter((p) => p.id !== id));
    toast.success("Shuttle Path deleted successfully");
  };

  const handleCopy = (pt: ShuttlePathItem) => {
    const newPt: ShuttlePathItem = {
      ...pt,
      id: `sp-${Date.now()}`,
      pathName: `${pt.pathName} (Copy)`,
      createdDate: new Date().toLocaleString(),
    };
    setPaths((prev) => [newPt, ...prev]);
    toast.success(`Copied ${pt.pathName}`);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formPathName.trim()) {
      toast.error("Please enter Path Name");
      return;
    }
    if (formStops.length < 2) {
      toast.error("At least 2 stops are required, in visit order");
      return;
    }

    const startPoint = formStops[0];
    const endPoint = formStops[formStops.length - 1];

    if (editingPath) {
      setPaths((prev) =>
        prev.map((p) =>
          p.id === editingPath.id
            ? {
                ...p,
                company: formCompany,
                pathName: formPathName,
                shiftType: formShiftType,
                startPoint,
                endPoint,
                totalShuttlePoints: formStops.length,
                modifiedBy: "Admin",
                modifiedDate: new Date().toLocaleString(),
              }
            : p
        )
      );
      toast.success("Shuttle Path updated successfully");
    } else {
      const newPt: ShuttlePathItem = {
        id: `sp-${Date.now()}`,
        company: formCompany,
        pathName: formPathName,
        shiftType: formShiftType,
        startPoint,
        endPoint,
        totalShuttlePoints: formStops.length,
        createdBy: "Admin",
        createdDate: new Date().toLocaleString(),
        modifiedBy: "--",
        modifiedDate: "--",
      };
      setPaths((prev) => [newPt, ...prev]);
      toast.success("Shuttle Path created successfully");
    }
    setDrawerOpen(false);
  };

  const handleSort = (fieldId: string) => {
    const f = fieldId as keyof ShuttlePathItem;
    if (sortField === f) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(f);
      setSortDirection("asc");
    }
  };

  const filteredPaths = useMemo(() => {
    return paths.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      if (searchField === "company") return p.company.toLowerCase().includes(q);
      if (searchField === "pathName") return p.pathName.toLowerCase().includes(q);
      if (searchField === "shiftType") return p.shiftType.toLowerCase().includes(q);
      return (
        p.company.toLowerCase().includes(q) ||
        p.pathName.toLowerCase().includes(q) ||
        p.shiftType.toLowerCase().includes(q) ||
        p.startPoint.toLowerCase().includes(q) ||
        p.endPoint.toLowerCase().includes(q) ||
        p.createdBy.toLowerCase().includes(q)
      );
    });
  }, [paths, searchQuery, searchField]);

  const sortedPaths = useMemo(() => {
    return [...filteredPaths].sort((a, b) => {
      const valA = a[sortField] ?? "";
      const valB = b[sortField] ?? "";
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredPaths, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedPaths.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedPaths.slice(start, start + pageSize);
  }, [sortedPaths, currentPage, pageSize]);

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
            <DropdownMenuItem onClick={() => setSearchField("pathName")}>Path Name</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("shiftType")}>Shift Type</DropdownMenuItem>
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

      {/* + Shuttle Path Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Shuttle Path</span>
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
              Shuttle Path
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
                      <RouteIcon className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <span>No shuttle paths found matching your criteria</span>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((path, index) => {
                  const globalIdx = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={path.id}
                      onDoubleClick={() => handleOpenEdit(path)}
                      className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    >
                      <td className="w-12 px-3 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {globalIdx}
                      </td>
                      {activeColumns.map((col) => {
                        if (col.id === "company") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-[#0089FF] hover:underline font-semibold">
                              {path.company}
                            </td>
                          );
                        }
                        if (col.id === "pathName") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-900 dark:text-slate-100 font-semibold">
                              {path.pathName}
                            </td>
                          );
                        }
                        if (col.id === "shiftType") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap">
                              <span
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold",
                                  path.shiftType === "Login"
                                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                                    : "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                                )}
                              >
                                {path.shiftType}
                              </span>
                            </td>
                          );
                        }
                        if (col.id === "totalShuttlePoints") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-center font-mono font-semibold">
                              {path.totalShuttlePoints}
                            </td>
                          );
                        }
                        const val = path[col.id as keyof ShuttlePathItem] || "--";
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
                              handleOpenEdit(path);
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
                              handleCopy(path);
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
                              handleDelete(path.id);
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
              {filteredPaths.length === 0
                ? "0 records"
                : `${(currentPage - 1) * pageSize + 1}-${Math.min(currentPage * pageSize, filteredPaths.length)} of ${filteredPaths.length} records`}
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

      {/* Add / Edit Shuttle Path Drawer (Matching Reference Image 2) */}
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
            Shuttle Path Detail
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

              {/* Path Name * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Path Name <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formPathName}
                  onChange={(e) => setFormPathName(e.target.value)}
                  placeholder="Enter Path Name"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </div>

              {/* Stops Section */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Stops
                  </label>
                  <span className="text-[11px] font-semibold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                    {formStops.length}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mb-2.5">
                  At least 2 stops are required, in visit order.
                </p>

                {/* Table of stops with Drag Handle, Amber Badges, and Searchable Portal Dropdown */}
                <div className="rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-visible">
                  <div className="grid grid-cols-[24px_28px_1fr_32px] items-center px-2 py-1.5 bg-slate-100/80 dark:bg-slate-800 border-b border-[#DFE3EB] dark:border-slate-700 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <span></span>
                    <span className="text-center">#</span>
                    <span>SHUTTLE POINT / OFFICE</span>
                    <span></span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {formStops.map((stop, idx) => {
                      const isDragging = draggedStopIndex === idx;
                      const isDragOver = dragOverStopIndex === idx;

                      return (
                        <div
                          key={idx}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", String(idx));
                            e.dataTransfer.effectAllowed = "move";
                            setDraggedStopIndex(idx);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                            if (dragOverStopIndex !== idx) {
                              setDragOverStopIndex(idx);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverStopIndex === idx) {
                              setDragOverStopIndex(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedStopIndex !== null && draggedStopIndex !== idx) {
                              handleReorderStops(draggedStopIndex, idx);
                            }
                            setDraggedStopIndex(null);
                            setDragOverStopIndex(null);
                          }}
                          className={cn(
                            "grid grid-cols-[24px_28px_1fr_32px] items-center p-1.5 gap-1.5 bg-white dark:bg-slate-900 transition-all select-none",
                            isDragging && "opacity-40 bg-blue-50/50 dark:bg-blue-900/20",
                            isDragOver && "border-t-2 border-[#0089FF] bg-blue-50/30 dark:bg-blue-900/10"
                          )}
                        >
                          {/* 1. Drag Handle (Red Box 1 in Reference Screenshot) */}
                          <div
                            className="flex items-center justify-center cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            title="Drag to reorder stop"
                          >
                            <GripVertical className="h-4 w-4 stroke-[2.2]" />
                          </div>

                          {/* 2. Amber/Yellow Number Badge matching Reference Screenshot */}
                          <div className="flex items-center justify-center">
                            <span className="h-5 w-5 rounded-full bg-amber-400 text-white font-bold flex items-center justify-center text-[10px] shadow-2xs">
                              {idx + 1}
                            </span>
                          </div>

                          {/* 3. Custom Searchable Dropdown with Radix Popover (Portal, z-[9999]) */}
                          <ShuttlePointSelect
                            value={stop}
                            options={availableStops}
                            onChange={(val) => handleStopChange(idx, val)}
                          />

                          {/* 4. Delete Stop Button with Hover Tooltip */}
                          <TooltipProvider delayDuration={150}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStop(idx)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer active:scale-95"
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
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Reference Distance (km) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Reference Distance (km)
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={formDistance}
                    onChange={(e) => setFormDistance(e.target.value)}
                    placeholder="Add 2 stops"
                    className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 pl-3 pr-9 text-xs text-foreground font-mono font-medium shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20"
                  />
                  <span className="absolute right-3 text-xs text-muted-foreground pointer-events-none font-medium">km</span>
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
            <ShuttleDetailMap mode="path" stops={mapStops} />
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
        defaultColumns={DEFAULT_SHUTTLE_PATH_COLUMNS}
        title="Shuttle Path Columns Settings"
      />
    </div>
  );
}
