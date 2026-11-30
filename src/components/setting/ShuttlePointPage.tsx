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
  MapPin,
  Building2,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
import { ShuttleDetailMap } from "./ShuttleDetailMap";
import { Upload } from "lucide-react";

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

export type ShuttlePointItem = {
  id: string;
  company: string;
  office: string;
  shuttlePoint: string;
  landmark: string;
  latitude: string;
  longitude: string;
  radius: string;
  images: string;
  createdBy: string;
  createdDate: string;
  modifiedBy: string;
  modifiedDate: string;
};

export const INITIAL_SHUTTLE_POINTS: ShuttlePointItem[] = [
  { id: "sp-1", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Abhva Circle", landmark: "Abhva Circle, Surat", latitude: "21.1049", longitude: "72.7538", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-2", company: "Bharat Transport Co.", office: "Bharat Office", shuttlePoint: "BH101-Bharat Office", landmark: "--", latitude: "21.1162883", longitude: "72.7417269", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:52:38 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-3", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Bhimpor Chokdi", landmark: "Bhimpor Chokdi, Surat", latitude: "21.0968", longitude: "72.733", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-4", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Dumas Road", landmark: "Dumas Road, Surat", latitude: "21.118", longitude: "72.744", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-5", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Dungri Chokadi", landmark: "--", latitude: "20.682075", longitude: "72.960559", radius: "200", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 07:22:23 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-6", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Magdalla Port Road", landmark: "Magdalla Port Road, Surat", latitude: "21.1275", longitude: "72.7312", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-7", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Ring Road Stop", landmark: "Near the circle", latitude: "21.1702", longitude: "72.8311", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-8", company: "Bharat Transport Co.", office: "All", shuttlePoint: "Surat Airport Gate", landmark: "Surat Airport Gate, Surat", latitude: "21.1141", longitude: "72.7418", radius: "100", images: "--", createdBy: "Demo Admin", createdDate: "24-11-2026 02:55:04 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-9", company: "Bighit", office: "bangtang", shuttlePoint: "bangtang", landmark: "Valsad, Valsad Taluka, Valsad, Gujarat, 396001, India", latitude: "20.5849028", longitude: "72.9358292", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 05:56:51 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-10", company: "Bighit", office: "All", shuttlePoint: "home", landmark: "--", latitude: "20.6052302", longitude: "72.938785", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:33:18 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-11", company: "Bighit", office: "All", shuttlePoint: "point1", landmark: "--", latitude: "20.5463287", longitude: "72.930338", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 05:05:42 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-12", company: "Bighit", office: "All", shuttlePoint: "point2", landmark: "--", latitude: "20.5871526", longitude: "72.8076787", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 05:08:13 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-13", company: "Bighit", office: "All", shuttlePoint: "point3", landmark: "--", latitude: "20.6045874", longitude: "72.9898167", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "25-11-2026 10:28:31 AM", modifiedBy: "Shifa Ajmeri", modifiedDate: "25-11-2026 10:28:48 AM" },
  { id: "sp-14", company: "Bighit", office: "All", shuttlePoint: "point4", landmark: "--", latitude: "20.6052452", longitude: "72.9388064", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "25-11-2026 10:30:07 AM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-15", company: "Bighit", office: "All", shuttlePoint: "uffiP1", landmark: "--", latitude: "20.5945245", longitude: "72.9352391", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:31:48 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-16", company: "Bighit", office: "All", shuttlePoint: "uffizio", landmark: "--", latitude: "20.5938014", longitude: "72.9388401", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:30:20 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-17", company: "Bighit", office: "Uffizio", shuttlePoint: "Uffizio (Office)", landmark: "Valsad, Valsad Taluka, Valsad, Gujarat, 396001, India", latitude: "20.5842364", longitude: "72.8386872", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:35:07 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sp-18", company: "Bighit", office: "All", shuttlePoint: "uffpa2", landmark: "--", latitude: "20.5930582", longitude: "72.9327714", radius: "100", images: "--", createdBy: "Shifa Ajmeri", createdDate: "26-11-2026 05:32:30 PM", modifiedBy: "--", modifiedDate: "--" },
];

export const DEFAULT_SHUTTLE_POINT_COLUMNS: ColumnConfigItem[] = [
  { id: "company", label: "COMPANY", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "office", label: "OFFICE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "shuttlePoint", label: "SHUTTLE POINT", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "landmark", label: "LANDMARK", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "latitude", label: "LATITUDE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "longitude", label: "LONGITUDE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "radius", label: "RADIUS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "images", label: "IMAGES", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "createdBy", label: "CREATED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "createdDate", label: "CREATED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
  { id: "modifiedBy", label: "MODIFIED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 10 },
  { id: "modifiedDate", label: "MODIFIED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 11 },
];

export function ShuttlePointPage() {
  const { isSingle } = useLayoutMode();
  const [points, setPoints] = useState<ShuttlePointItem[]>(INITIAL_SHUTTLE_POINTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const [sortField, setSortField] = useState<keyof ShuttlePointItem>("company");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isFavorite, setIsFavorite] = useState(false);

  // Column Configuration Modal
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: DEFAULT_SHUTTLE_POINT_COLUMNS,
    frozenColumnsCount: 1,
  });

  // Add / Edit Side Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<ShuttlePointItem | null>(null);

  // Form Fields (Image 1: Shuttle Point Detail)
  const [formCompany, setFormCompany] = useState("autosrcompany");
  const [formOffice, setFormOffice] = useState("All");
  const [formPointName, setFormPointName] = useState("");
  const [formLandmark, setFormLandmark] = useState("");
  const [formLatitude, setFormLatitude] = useState("");
  const [formLongitude, setFormLongitude] = useState("");
  const [formRadius, setFormRadius] = useState("100");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const pointCoords = useMemo(() => {
    const lat = parseFloat(formLatitude);
    const lng = parseFloat(formLongitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      return { lat, lng };
    }
    return null;
  }, [formLatitude, formLongitude]);

  const handlePointChange = (coords: { lat: number; lng: number }) => {
    setFormLatitude(coords.lat.toString());
    setFormLongitude(coords.lng.toString());
  };

  const handleReset = () => {
    setFormPointName("");
    setFormLandmark("");
    setFormLatitude("");
    setFormLongitude("");
    setFormRadius("100");
    setUploadedImages([]);
  };

  const activeColumns = useMemo(
    () => columnSettings.columns.filter((c) => c.showable && !c.isGroupHeader),
    [columnSettings]
  );

  const handleOpenAdd = () => {
    setEditingPoint(null);
    setFormCompany("autosrcompany");
    setFormOffice("All");
    setFormPointName("");
    setFormLandmark("");
    setFormLatitude("");
    setFormLongitude("");
    setFormRadius("100");
    setUploadedImages([]);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (pt: ShuttlePointItem) => {
    setEditingPoint(pt);
    setFormCompany(pt.company);
    setFormOffice(pt.office);
    setFormPointName(pt.shuttlePoint);
    setFormLandmark(pt.landmark === "--" ? "" : pt.landmark);
    setFormLatitude(pt.latitude);
    setFormLongitude(pt.longitude);
    setFormRadius(pt.radius);
    setUploadedImages([]);
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    setPoints((prev) => prev.filter((p) => p.id !== id));
    toast.success("Shuttle Point deleted successfully");
  };

  const handleCopy = (pt: ShuttlePointItem) => {
    const newPt: ShuttlePointItem = {
      ...pt,
      id: `sp-${Date.now()}`,
      shuttlePoint: `${pt.shuttlePoint} (Copy)`,
      createdDate: new Date().toLocaleString(),
    };
    setPoints((prev) => [newPt, ...prev]);
    toast.success(`Copied ${pt.shuttlePoint}`);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPointName.trim()) {
      toast.error("Please enter Shuttle Point name");
      return;
    }
    if (!formLatitude.trim() || !formLongitude.trim()) {
      toast.error("Please enter Latitude and Longitude");
      return;
    }

    if (editingPoint) {
      setPoints((prev) =>
        prev.map((p) =>
          p.id === editingPoint.id
            ? {
                ...p,
                company: formCompany,
                office: formOffice,
                shuttlePoint: formPointName,
                landmark: formLandmark.trim() || "--",
                latitude: formLatitude,
                longitude: formLongitude,
                radius: formRadius,
                modifiedBy: "Admin",
                modifiedDate: new Date().toLocaleString(),
              }
            : p
        )
      );
      toast.success("Shuttle Point updated successfully");
    } else {
      const newPt: ShuttlePointItem = {
        id: `sp-${Date.now()}`,
        company: formCompany,
        office: formOffice,
        shuttlePoint: formPointName,
        landmark: formLandmark.trim() || "--",
        latitude: formLatitude,
        longitude: formLongitude,
        radius: formRadius,
        images: "--",
        createdBy: "Admin",
        createdDate: new Date().toLocaleString(),
        modifiedBy: "--",
        modifiedDate: "--",
      };
      setPoints((prev) => [newPt, ...prev]);
      toast.success("Shuttle Point created successfully");
    }
    setDrawerOpen(false);
  };

  const handleSort = (fieldId: string) => {
    const f = fieldId as keyof ShuttlePointItem;
    if (sortField === f) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(f);
      setSortDirection("asc");
    }
  };

  const filteredPoints = useMemo(() => {
    return points.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      if (searchField === "company") return p.company.toLowerCase().includes(q);
      if (searchField === "shuttlePoint") return p.shuttlePoint.toLowerCase().includes(q);
      if (searchField === "office") return p.office.toLowerCase().includes(q);
      return (
        p.company.toLowerCase().includes(q) ||
        p.shuttlePoint.toLowerCase().includes(q) ||
        p.office.toLowerCase().includes(q) ||
        p.landmark.toLowerCase().includes(q) ||
        p.latitude.includes(q) ||
        p.longitude.includes(q) ||
        p.createdBy.toLowerCase().includes(q)
      );
    });
  }, [points, searchQuery, searchField]);

  const sortedPoints = useMemo(() => {
    return [...filteredPoints].sort((a, b) => {
      const valA = a[sortField] || "";
      const valB = b[sortField] || "";
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredPoints, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedPoints.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedPoints.slice(start, start + pageSize);
  }, [sortedPoints, currentPage, pageSize]);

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
            <DropdownMenuItem onClick={() => setSearchField("shuttlePoint")}>Shuttle Point</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSearchField("office")}>Office</DropdownMenuItem>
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

      {/* + Shuttle Point Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Shuttle Point</span>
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
              Shuttle Point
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
                      <MapPin className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <span>No shuttle points found matching your search</span>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((pt, index) => {
                  const globalIdx = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={pt.id}
                      onDoubleClick={() => handleOpenEdit(pt)}
                      className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    >
                      <td className="w-12 px-3 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {globalIdx}
                      </td>
                      {activeColumns.map((col) => {
                        if (col.id === "company") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-[#0089FF] hover:underline font-semibold">
                              {pt.company}
                            </td>
                          );
                        }
                        if (col.id === "shuttlePoint") {
                          return (
                            <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-900 dark:text-slate-100 font-semibold">
                              {pt.shuttlePoint}
                            </td>
                          );
                        }
                        const val = pt[col.id as keyof ShuttlePointItem] || "--";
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
                              handleOpenEdit(pt);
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
                              handleCopy(pt);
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
                              handleDelete(pt.id);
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
              {filteredPoints.length === 0
                ? "0 records"
                : `${(currentPage - 1) * pageSize + 1}-${Math.min(currentPage * pageSize, filteredPoints.length)} of ${filteredPoints.length} records`}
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

      {/* Add / Edit Shuttle Point Drawer (Matching Reference Image 1) */}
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
            Shuttle Point Detail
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
            <form onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 space-y-4 text-xs">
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

              {/* Shuttle Point Name * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Shuttle Point Name <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formPointName}
                  onChange={(e) => setFormPointName(e.target.value)}
                  placeholder="Enter Shuttle Point Name"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </div>

              {/* Landmark */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Landmark
                </label>
                <input
                  type="text"
                  value={formLandmark}
                  onChange={(e) => setFormLandmark(e.target.value)}
                  placeholder="Enter Landmark"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </div>

              {/* Coordinates * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Coordinates <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative flex items-center h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-2.5 text-xs text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    readOnly
                    value={formLatitude && formLongitude ? `${formLatitude}, ${formLongitude}` : ""}
                    placeholder="Click the map to choose a location"
                    className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none cursor-default font-mono"
                  />
                </div>
              </div>

              {/* Radius (Meters) * */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Radius (Meters) <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    required
                    value={formRadius}
                    onChange={(e) => setFormRadius(e.target.value)}
                    placeholder="100"
                    className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 pl-3 pr-8 text-xs text-foreground font-mono font-medium shadow-2xs focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20"
                  />
                  <span className="absolute right-3 text-xs text-muted-foreground pointer-events-none font-medium">m</span>
                </div>
              </div>

              {/* Upload Images */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Upload Images :
                  </label>
                  <span className="text-[11px] font-semibold text-muted-foreground">{uploadedImages.length}/3</span>
                </div>
                <label className="flex flex-col items-center justify-center p-4 border border-dashed border-[#DFE3EB] dark:border-slate-800 rounded-lg hover:border-[#0089FF] transition-colors cursor-pointer bg-slate-50/50 dark:bg-slate-800/30">
                  <Upload className="h-6 w-6 text-slate-400 mb-1.5 stroke-[1.8]" />
                  <span className="text-xs font-semibold text-[#0089FF]">Choose files</span>
                  <span className="text-[11px] text-muted-foreground">or drop them here</span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/jpg"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        const files = Array.from(e.target.files).slice(0, 3);
                        const urls = files.map((f) => URL.createObjectURL(f));
                        setUploadedImages(urls);
                      }
                    }}
                  />
                </label>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  JPG, JPEG or PNG only. Maximum 3 images, 1 MB each.
                </p>
              </div>
            </form>

            {/* Sticky Action Buttons at bottom of left form */}
            <div className="p-4 border-t border-[#DFE3EB] dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={handleSave}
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
            <ShuttleDetailMap
              mode="point"
              pointCoordinates={pointCoords}
              pointRadius={parseInt(formRadius) || 100}
              onPointChange={handlePointChange}
            />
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
        defaultColumns={DEFAULT_SHUTTLE_POINT_COLUMNS}
        title="Shuttle Point Columns Settings"
      />
    </div>
  );
}
