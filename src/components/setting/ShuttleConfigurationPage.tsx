import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  RotateCcw,
  Check,
  Search,
  Plus,
  Download,
  Copy,
  Trash2,
  Edit2,
  Star,
  Settings,
  Sliders,
  FileSpreadsheet,
  FileText,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar,
  Building2,
  MoreVertical,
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
import { SelectDropdown, type DropdownOption } from "@/components/ui/select-dropdown";
import { cn } from "@/lib/utils";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";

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

export type ShuttleConfigItem = {
  id: string;
  company: string;
  configurationName: string;
  status: "Active" | "Inactive";
  effectiveState: string;
  validFrom: string;
  validTill: string;
  copiedFrom: string;
  createdBy: string;
  createdDate: string;
  modifiedBy: string;
  modifiedDate: string;
};

export const INITIAL_SHUTTLE_CONFIGS: ShuttleConfigItem[] = [
  { id: "sc-1", company: "Bighit", configurationName: "config", status: "Active", effectiveState: "Current", validFrom: "24-11-2026", validTill: "--", copiedFrom: "--", createdBy: "Shifa Ajmeri", createdDate: "24-11-2026 06:01:15 PM", modifiedBy: "Shifa Ajmeri", modifiedDate: "25-11-2026 10:50:57 AM" },
  { id: "sc-2", company: "CommuteX", configurationName: "CMX Shuttle Configuration", status: "Active", effectiveState: "Current", validFrom: "27-11-2026", validTill: "--", copiedFrom: "--", createdBy: "Priya Test", createdDate: "26-11-2026 02:59:58 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sc-3", company: "ETSCompany", configurationName: "ETS company", status: "Active", effectiveState: "Current", validFrom: "24-11-2026", validTill: "--", copiedFrom: "--", createdBy: "Super Admin", createdDate: "24-11-2026 01:47:32 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sc-4", company: "Larsen and turbo", configurationName: "config1", status: "Active", effectiveState: "Current", validFrom: "28-11-2026", validTill: "--", copiedFrom: "--", createdBy: "Abhishek Nair", createdDate: "27-11-2026 03:07:24 PM", modifiedBy: "--", modifiedDate: "--" },
  { id: "sc-5", company: "Uffizio Group", configurationName: "Uffizio Configration", status: "Active", effectiveState: "Current", validFrom: "25-11-2026", validTill: "--", copiedFrom: "--", createdBy: "Demo Admin", createdDate: "25-11-2026 11:52:55 AM", modifiedBy: "--", modifiedDate: "--" },
];

export const DEFAULT_SHUTTLE_CONFIG_COLUMNS: ColumnConfigItem[] = [
  { id: "company", label: "COMPANY", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "configurationName", label: "CONFIGURATION NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "status", label: "STATUS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "effectiveState", label: "EFFECTIVE STATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "validFrom", label: "VALID FROM", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "validTill", label: "VALID TILL", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "copiedFrom", label: "COPIED FROM", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "createdBy", label: "CREATED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "createdDate", label: "CREATED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "modifiedBy", label: "MODIFIED BY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
  { id: "modifiedDate", label: "MODIFIED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 10 },
];

// ─── Top Level Tab Types ────────────────────────────────────────────────────────
export type ConfigTopTab =
  | "general"
  | "tracking"
  | "admin_configurations"
  | "employee_app_configurations";

// ─── Sub-category IDs ────────────────────────────────────────────────────────────
export type TrackingSubCategory = "virtual_waypoint";

export type AdminSubCategory =
  | "operations"
  | "attendance"
  | "auto_trip_start"
  | "tripsheets"
  | "booking_restrictions"
  | "manage_bookings";

export type EmployeeAppSubCategory =
  | "booking_features"
  | "route_stop_display"
  | "seat_selection"
  | "employee_booking_restrictions"
  | "employee_communications"
  | "booking_windows";

// ─── Dropdown Options ────────────────────────────────────────────────────────────
const COMPANY_OPTIONS: DropdownOption[] = [
  { value: "CommuteX", label: "CommuteX" },
  { value: "HP Company", label: "HP Company" },
  { value: "ABC Logistics", label: "ABC Logistics" },
  { value: "Uffizio Enterprise", label: "Uffizio Enterprise" },
];

const COPY_FROM_OPTIONS: DropdownOption[] = [
  { value: "Select", label: "Select" },
  { value: "Default Shuttle Config", label: "Default Shuttle Config" },
  { value: "Night Shift Config", label: "Night Shift Config" },
];

const STATUS_OPTIONS: DropdownOption[] = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

// ─── Reusable Field-Beside-Value Row Matching ObjectSettingPage & AlertSettingPage ──
function FormFieldRow({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-h-[32px]">
      <label className="w-44 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 select-none">
        {label}
        {required && <span className="text-red-500 font-bold ml-0.5">*</span>} :
      </label>
      <div className="w-full max-w-[320px] sm:max-w-[340px]">{children}</div>
    </div>
  );
}

// ─── Clean Inline Yes / No Radio Control Matching Reference Screenshots ─────────
function YesNoRadio({
  name,
  value,
  onChange,
}: {
  name: string;
  value: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-6 h-8 select-none">
      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-foreground">
        <input
          type="radio"
          name={name}
          checked={value === true}
          onChange={() => onChange(true)}
          className="accent-[#0089FF] h-4 w-4 cursor-pointer"
        />
        <span>Yes</span>
      </label>
      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-foreground">
        <input
          type="radio"
          name={name}
          checked={value === false}
          onChange={() => onChange(false)}
          className="accent-[#0089FF] h-4 w-4 cursor-pointer"
        />
        <span>No</span>
      </label>
    </div>
  );
}

// ─── MAIN SHUTTLE CONFIGURATION COMPONENT ───────────────────────────────────────
export function ShuttleConfigurationPage() {
  const navigate = useNavigate();

  // Drawer Open State (Opening as Side Drawer)
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Table Listing States (Image 4)
  const [configs, setConfigs] = useState<ShuttleConfigItem[]>(INITIAL_SHUTTLE_CONFIGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const [sortField, setSortField] = useState<keyof ShuttleConfigItem>("company");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isFavorite, setIsFavorite] = useState(false);
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: DEFAULT_SHUTTLE_CONFIG_COLUMNS,
    frozenColumnsCount: 1,
  });
  const [editingConfigId, setEditingConfigId] = useState<string | null>(null);

  // Top Tabs (Detail View)
  const [topTab, setTopTab] = useState<ConfigTopTab>("general");

  // Sub Category Selections
  const [trackingSub, setTrackingSub] = useState<TrackingSubCategory>("virtual_waypoint");
  const [adminSub, setAdminSub] = useState<AdminSubCategory>("operations");
  const [employeeAppSub, setEmployeeAppSub] = useState<EmployeeAppSubCategory>("booking_features");

  // Side Panel State (Collapsible + Search matching reference image media_1795154342171_cf5e9154.png)
  const [isSidePanelCollapsed, setIsSidePanelCollapsed] = useState(false);
  const [subCategorySearch, setSubCategorySearch] = useState("");

  // 1. General States (Screen 1)
  const [company, setCompany] = useState("CommuteX");
  const [configName, setConfigName] = useState("");
  const [copyFrom, setCopyFrom] = useState("Select");
  const [status, setStatus] = useState("Active");
  const [validFrom, setValidFrom] = useState("");
  const [validTill, setValidTill] = useState("");

  // 2. Tracking States (Screen 2)
  const [virtualWaypointEnabled, setVirtualWaypointEnabled] = useState(false);
  const [geofenceRadius, setGeofenceRadius] = useState("50");
  const [bufferTimeRange, setBufferTimeRange] = useState("30");
  const [approxDistance, setApproxDistance] = useState("1000");

  // 3. Admin Configurations States (Screen 3)
  // Operations (7)
  const [marshalForRoutes, setMarshalForRoutes] = useState(false);
  const [enableMultiDriver, setEnableMultiDriver] = useState(false);
  const [tripEndCutoff, setTripEndCutoff] = useState("0");
  const [saveSeatForMarshal, setSaveSeatForMarshal] = useState(false);
  const [transferEmployees, setTransferEmployees] = useState(false);
  const [allowedTripDays, setAllowedTripDays] = useState("2");
  const [transferEmployeesTimeLimit, setTransferEmployeesTimeLimit] = useState("120");

  // Attendance (2)
  const [autoPunchIn, setAutoPunchIn] = useState(true);
  const [allowQrAttendance, setAllowQrAttendance] = useState(true);

  // Admin Auto Trip Start (5)
  const [autoTripStart, setAutoTripStart] = useState(true);
  const [autoStartBuffer, setAutoStartBuffer] = useState("15");
  const [autoStartGeofenceExit, setAutoStartGeofenceExit] = useState(true);
  const [autoEndTripFinalStop, setAutoEndTripFinalStop] = useState(true);
  const [autoEndBuffer, setAutoEndBuffer] = useState("20");

  // Tripsheets (3)
  const [digitalTripsheet, setDigitalTripsheet] = useState(true);
  const [driverSignature, setDriverSignature] = useState(false);
  const [printManifest, setPrintManifest] = useState(true);

  // Admin Booking Restrictions (4)
  const [restrictAssignedOffice, setRestrictAssignedOffice] = useState(true);
  const [maxActiveBookings, setMaxActiveBookings] = useState("2");
  const [adminCancelCutoff, setAdminCancelCutoff] = useState("1");
  const [crossBranchBooking, setCrossBranchBooking] = useState(false);

  // 4. Employee App Configurations States (Screen 4)
  // Booking Features (7)
  const [radiusVisibility, setRadiusVisibility] = useState("1500");
  const [officeGeofence, setOfficeGeofence] = useState("500");
  const [enableInteroffice, setEnableInteroffice] = useState(false);
  const [showWalkTime, setShowWalkTime] = useState(true);
  const [showSeatAvailability, setShowSeatAvailability] = useState(true);
  const [showSeatNumber, setShowSeatNumber] = useState(true);
  const [startTimeInsteadShift, setStartTimeInsteadShift] = useState(false);

  // Route and Stop Display (6)
  const [displayLiveLocation, setDisplayLiveLocation] = useState(true);
  const [displayEtas, setDisplayEtas] = useState(true);
  const [showPolyline, setShowPolyline] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [trafficHeatmap, setTrafficHeatmap] = useState(false);
  const [showDriverRating, setShowDriverRating] = useState(true);

  // Seat Selection (3)
  const [interactiveSeats, setInteractiveSeats] = useState(true);
  const [reserveFrontSeats, setReserveFrontSeats] = useState(true);
  const [autoAllocateSeat, setAutoAllocateSeat] = useState(false);

  // Employee Booking Restrictions (5)
  const [advanceWindowDays, setAdvanceWindowDays] = useState("7");
  const [cancellationCutoffMins, setCancellationCutoffMins] = useState("60");
  const [noShowPenaltyDays, setNoShowPenaltyDays] = useState("3");
  const [simultaneousBookings, setSimultaneousBookings] = useState(true);
  const [managerApprovalSpecial, setManagerApprovalSpecial] = useState(false);

  // Employee Communications (3)
  const [pushDispatch, setPushDispatch] = useState(true);
  const [smsTracking, setSmsTracking] = useState(true);
  const [alert10MinsAway, setAlert10MinsAway] = useState(true);

  // Booking Windows (5)
  const [morningCutoff, setMorningCutoff] = useState("21:00");
  const [eveningCutoff, setEveningCutoff] = useState("15:00");
  const [emergencyBookings, setEmergencyBookings] = useState(true);
  const [emergencyLeadTime, setEmergencyLeadTime] = useState("30");
  const [weekendBooking, setWeekendBooking] = useState(false);

  const TOP_TABS: { id: ConfigTopTab; label: string }[] = [
    { id: "general", label: "General" },
    { id: "tracking", label: "Tracking" },
    { id: "admin_configurations", label: "Admin Configurations" },
    { id: "employee_app_configurations", label: "Employee App Configurations" },
  ];

  const TRACKING_SUB_CATEGORIES: { id: TrackingSubCategory; name: string; count: number }[] = [
    { id: "virtual_waypoint", name: "Virtual Waypoint", count: 4 },
  ];

  const ADMIN_SUB_CATEGORIES: { id: AdminSubCategory; name: string; count: number }[] = [
    { id: "operations", name: "Operations", count: 7 },
    { id: "attendance", name: "Attendance", count: 2 },
    { id: "auto_trip_start", name: "Admin Auto Trip Start", count: 5 },
    { id: "tripsheets", name: "Tripsheets", count: 3 },
    { id: "booking_restrictions", name: "Admin Booking Restrictions", count: 4 },
    { id: "manage_bookings", name: "Manage Bookings", count: 0 },
  ];

  const EMPLOYEE_APP_SUB_CATEGORIES: { id: EmployeeAppSubCategory; name: string; count: number }[] = [
    { id: "booking_features", name: "Booking Features", count: 7 },
    { id: "route_stop_display", name: "Route and Stop Display", count: 6 },
    { id: "seat_selection", name: "Seat Selection", count: 3 },
    { id: "employee_booking_restrictions", name: "Employee Booking Restrictions", count: 5 },
    { id: "employee_communications", name: "Employee Communications", count: 3 },
    { id: "booking_windows", name: "Booking Windows", count: 5 },
  ];

  // Active sub categories list depending on active top tab
  const activeSubCategoriesList = useMemo(() => {
    if (topTab === "tracking") return TRACKING_SUB_CATEGORIES;
    if (topTab === "admin_configurations") return ADMIN_SUB_CATEGORIES;
    if (topTab === "employee_app_configurations") return EMPLOYEE_APP_SUB_CATEGORIES;
    return [];
  }, [topTab]);

  // Filtered by search input
  const filteredSubCategories = useMemo(() => {
    const q = subCategorySearch.trim().toLowerCase();
    if (!q) return activeSubCategoriesList;
    return activeSubCategoriesList.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
  }, [activeSubCategoriesList, subCategorySearch]);

  const handleReset = () => {
    setCompany("CommuteX");
    setConfigName("");
    setCopyFrom("Select");
    setStatus("Active");
    setValidFrom("");
    setValidTill("");

    setVirtualWaypointEnabled(false);
    setGeofenceRadius("50");
    setBufferTimeRange("30");
    setApproxDistance("1000");

    setMarshalForRoutes(false);
    setEnableMultiDriver(false);
    setTripEndCutoff("0");
    setSaveSeatForMarshal(false);
    setTransferEmployees(false);
    setAllowedTripDays("2");
    setTransferEmployeesTimeLimit("120");

    setRadiusVisibility("1500");
    setOfficeGeofence("500");
    setEnableInteroffice(false);
    setShowWalkTime(true);
    setShowSeatAvailability(true);
    setShowSeatNumber(true);
    setStartTimeInsteadShift(false);

    toast.info("Configuration reset to defaults");
  };

  const activeColumns = useMemo(
    () => columnSettings.columns.filter((c) => c.showable && !c.isGroupHeader),
    [columnSettings]
  );

  const handleOpenAddConfig = () => {
    setEditingConfigId(null);
    setCompany("CommuteX");
    setConfigName("");
    setCopyFrom("Select");
    setStatus("Active");
    setValidFrom("");
    setValidTill("");
    setDrawerOpen(true);
  };

  const handleOpenEditConfig = (cfg: ShuttleConfigItem) => {
    setEditingConfigId(cfg.id);
    setCompany(cfg.company);
    setConfigName(cfg.configurationName);
    setStatus(cfg.status);
    setValidFrom(cfg.validFrom === "--" ? "" : cfg.validFrom);
    setDrawerOpen(true);
  };

  const handleDeleteConfig = (id: string) => {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
    toast.success("Shuttle Configuration deleted successfully");
  };

  const handleCopyConfig = (cfg: ShuttleConfigItem) => {
    const newCfg: ShuttleConfigItem = {
      ...cfg,
      id: `sc-${Date.now()}`,
      configurationName: `${cfg.configurationName} (Copy)`,
      createdDate: new Date().toLocaleString(),
    };
    setConfigs((prev) => [newCfg, ...prev]);
    toast.success(`Copied ${cfg.configurationName}`);
  };

  const handleSave = () => {
    if (!configName.trim()) {
      toast.error("Please enter Configuration Name");
      return;
    }
    if (editingConfigId) {
      setConfigs((prev) =>
        prev.map((c) =>
          c.id === editingConfigId
            ? {
                ...c,
                company,
                configurationName: configName,
                status: status as "Active" | "Inactive",
                validFrom: validFrom || new Date().toLocaleDateString(),
                validTill: validTill || "--",
                modifiedBy: "Admin",
                modifiedDate: new Date().toLocaleString(),
              }
            : c
        )
      );
      toast.success("Shuttle Configuration updated successfully");
    } else {
      const newCfg: ShuttleConfigItem = {
        id: `sc-${Date.now()}`,
        company,
        configurationName: configName,
        status: status as "Active" | "Inactive",
        effectiveState: "Current",
        validFrom: validFrom || new Date().toLocaleDateString(),
        validTill: validTill || "--",
        copiedFrom: copyFrom !== "Select" ? copyFrom : "--",
        createdBy: "Admin",
        createdDate: new Date().toLocaleString(),
        modifiedBy: "--",
        modifiedDate: "--",
      };
      setConfigs((prev) => [newCfg, ...prev]);
      toast.success("Shuttle Configuration saved successfully");
    }
    setDrawerOpen(false);
  };

  const handleSort = (fieldId: string) => {
    const f = fieldId as keyof ShuttleConfigItem;
    if (sortField === f) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(f);
      setSortDirection("asc");
    }
  };

  const filteredConfigs = useMemo(() => {
    return configs.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      if (searchField === "company") return c.company.toLowerCase().includes(q);
      if (searchField === "configurationName") return c.configurationName.toLowerCase().includes(q);
      return (
        c.company.toLowerCase().includes(q) ||
        c.configurationName.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q) ||
        c.createdBy.toLowerCase().includes(q)
      );
    });
  }, [configs, searchQuery, searchField]);

  const sortedConfigs = useMemo(() => {
    return [...filteredConfigs].sort((a, b) => {
      const valA = a[sortField] ?? "";
      const valB = b[sortField] ?? "";
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredConfigs, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedConfigs.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedConfigs.slice(start, start + pageSize);
  }, [sortedConfigs, currentPage, pageSize]);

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
                Shuttle Configuration
              </h1>
            </div>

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
                    <DropdownMenuItem onClick={() => setSearchField("configurationName")}>Configuration Name</DropdownMenuItem>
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

              {/* + Shuttle Configuration Button */}
              <button
                type="button"
                onClick={handleOpenAddConfig}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Shuttle Configuration</span>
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
                        <Sliders className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                        <span>No shuttle configurations found matching your search</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageRows.map((cfg, index) => {
                    const globalIdx = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr
                        key={cfg.id}
                        onDoubleClick={() => handleOpenEditConfig(cfg)}
                        className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                      >
                        <td className="w-12 px-3 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
                          {globalIdx}
                        </td>
                        {activeColumns.map((col) => {
                          if (col.id === "company") {
                            return (
                              <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-[#0089FF] hover:underline font-semibold">
                                {cfg.company}
                              </td>
                            );
                          }
                          if (col.id === "configurationName") {
                            return (
                              <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-900 dark:text-slate-100 font-semibold">
                                {cfg.configurationName}
                              </td>
                            );
                          }
                          if (col.id === "status") {
                            return (
                              <td key={col.id} className="px-3.5 py-2 text-xs whitespace-nowrap">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                  {cfg.status}
                                </span>
                              </td>
                            );
                          }
                          const val = cfg[col.id as keyof ShuttleConfigItem] || "--";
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
                                handleOpenEditConfig(cfg);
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
                                handleCopyConfig(cfg);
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
                                handleDeleteConfig(cfg.id);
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
                {filteredConfigs.length === 0
                  ? "0 records"
                  : `${(currentPage - 1) * pageSize + 1}-${Math.min(currentPage * pageSize, filteredConfigs.length)} of ${filteredConfigs.length} records`}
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
          defaultColumns={DEFAULT_SHUTTLE_CONFIG_COLUMNS}
          title="Shuttle Configuration Columns Settings"
        />
        {/* Flexible Side Drawer for Shuttle Configuration Detail */}
        <div
          className={cn(
            "fixed inset-0 top-[45px] z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300",
            drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          )}
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={cn(
            "fixed right-0 top-[45px] bottom-0 z-50 flex flex-col border-l border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl transition-all duration-300 ease-out select-none",
            topTab === "general"
              ? "w-full max-w-[620px] sm:max-w-[640px]"
              : "w-full max-w-[940px] sm:max-w-[980px]",
            drawerOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
          )}
        >
          {/* Header Bar */}
          <header className="flex h-13 items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 px-6 bg-white dark:bg-slate-900 shrink-0">
            <h2 className="text-[18px] font-semibold tracking-tight text-slate-900 dark:text-white">
              {editingConfigId ? "Edit Shuttle Configuration" : "Add Shuttle Configuration"}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* ─── 2. STANDARD IN-SCREEN PRIMARY LINE TABS BAR ─── */}
          <div className="flex items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-6 shrink-0 select-none text-xs h-10">
            <div className="flex items-center gap-8 h-full">
          {TOP_TABS.map((tab) => {
            const isActive = topTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setTopTab(tab.id);
                  setSubCategorySearch("");
                }}
                className={cn(
                  "relative h-full flex items-center px-0.5 text-xs transition-colors cursor-pointer select-none border-b-2 line-tab !rounded-none focus:outline-none",
                  isActive
                    ? "border-[#0089FF] text-[#0089FF] dark:text-blue-400 font-bold -mb-[1px]"
                    : "border-transparent text-muted-foreground font-medium hover:text-foreground hover:border-slate-300 dark:hover:border-slate-700"
                )}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 3. WORKSPACE AREA (Left Side Panel With Line Separator + Right Form Area) ─── */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* =====================================================================
            LEFT SIDE PANEL (Matching HubSpot Reference media_1795154342171_cf5e9154.png)
            Shown on Tracking, Admin Configurations, and Employee App Configurations
           ===================================================================== */}
        {topTab !== "general" && (
          <aside
            className={cn(
              "border-r border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-0 shrink-0 select-none transition-all duration-200",
              isSidePanelCollapsed ? "w-12 items-center" : "w-60 sm:w-68"
            )}
          >
            {!isSidePanelCollapsed ? (
              <>
                {/* 1. Header: Sub Category Title + Collapse Button */}
                <div className="px-4 pt-4 pb-3 flex items-center justify-between shrink-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                    Sub Category
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsSidePanelCollapsed(true)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Collapse sidebar"
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </button>
                </div>

                {/* 2. Search Input Matching Reference */}
                <div className="px-4 pb-3 shrink-0">
                  <div className="relative flex items-center">
                    <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search"
                      value={subCategorySearch}
                      onChange={(e) => setSubCategorySearch(e.target.value)}
                      className="h-8 w-full pl-8 pr-7 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-foreground placeholder:text-slate-400 focus:outline-none focus:border-[#0089FF] focus:ring-1 focus:ring-[#0089FF] shadow-2xs font-medium"
                    />
                    {subCategorySearch && (
                      <button
                        type="button"
                        onClick={() => setSubCategorySearch("")}
                        className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Sub-Category List Items (Active state matching HubSpot 'My reports 503') */}
                <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1 custom-scrollbar text-xs">
                  {filteredSubCategories.map((cat) => {
                    const isActive =
                      (topTab === "tracking" && cat.id === trackingSub) ||
                      (topTab === "admin_configurations" && cat.id === adminSub) ||
                      (topTab === "employee_app_configurations" && cat.id === employeeAppSub);

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          if (topTab === "tracking") setTrackingSub(cat.id as TrackingSubCategory);
                          if (topTab === "admin_configurations") setAdminSub(cat.id as AdminSubCategory);
                          if (topTab === "employee_app_configurations") setEmployeeAppSub(cat.id as EmployeeAppSubCategory);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors cursor-pointer text-left select-none",
                          isActive
                            ? "bg-[#E2E8F0] dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-2xs"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium"
                        )}
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                  {filteredSubCategories.length === 0 && (
                    <p className="py-4 text-center text-xs text-muted-foreground italic">
                      No categories found
                    </p>
                  )}
                </div>
              </>
            ) : (
              /* Collapsed State Icon Strip */
              <div className="pt-4 flex flex-col items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsSidePanelCollapsed(false)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Expand sidebar"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              </div>
            )}
          </aside>
        )}

        {/* =====================================================================
            RIGHT FORM BODY (Right of the line separator)
           ===================================================================== */}
        <main className="flex-1 min-h-0 overflow-y-auto px-8 py-6 custom-scrollbar">
          {/* TAB 1: GENERAL (Screen 1 - 6 Fields Only, Clean Field-Beside-Value) */}
          {topTab === "general" && (
            <div className="space-y-3.5 max-w-4xl text-xs">
              {/* Company * */}
              <FormFieldRow label="Company" required>
                <SelectDropdown
                  value={company}
                  options={COMPANY_OPTIONS}
                  onChange={setCompany}
                  placeholder="Select Company"
                />
              </FormFieldRow>

              {/* Configuration Name * */}
              <FormFieldRow label="Configuration Name" required>
                <input
                  type="text"
                  value={configName}
                  onChange={(e) => setConfigName(e.target.value)}
                  placeholder="Enter Configuration Name"
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </FormFieldRow>

              {/* Copy From */}
              <FormFieldRow label="Copy From">
                <SelectDropdown
                  value={copyFrom}
                  options={COPY_FROM_OPTIONS}
                  onChange={setCopyFrom}
                  placeholder="Select"
                />
              </FormFieldRow>

              {/* Status */}
              <FormFieldRow label="Status">
                <SelectDropdown
                  value={status}
                  options={STATUS_OPTIONS}
                  onChange={setStatus}
                  placeholder="Active"
                />
              </FormFieldRow>

              {/* Valid From * */}
              <FormFieldRow label="Valid From" required>
                <input
                  type="date"
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </FormFieldRow>

              {/* Valid Till */}
              <FormFieldRow label="Valid Till">
                <input
                  type="date"
                  value={validTill}
                  onChange={(e) => setValidTill(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs text-foreground shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                />
              </FormFieldRow>
            </div>
          )}

          {/* TAB 2: TRACKING (Screen 2 - Right 4 Fields) */}
          {topTab === "tracking" && (
            <div className="space-y-3.5 max-w-4xl text-xs">
              <FormFieldRow label="Virtual Waypoint Enabled">
                <YesNoRadio
                  name="virtualWaypointEnabled"
                  value={virtualWaypointEnabled}
                  onChange={setVirtualWaypointEnabled}
                />
              </FormFieldRow>

              <FormFieldRow label="Geofence Radius for Virtual Waypoints">
                <input
                  type="text"
                  value={geofenceRadius}
                  onChange={(e) => setGeofenceRadius(e.target.value)}
                  className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                />
              </FormFieldRow>

              <FormFieldRow label="Buffer Time Range for Geofence">
                <input
                  type="text"
                  value={bufferTimeRange}
                  onChange={(e) => setBufferTimeRange(e.target.value)}
                  className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                />
              </FormFieldRow>

              <FormFieldRow label="Approx Distance Between Virtual Waypoints">
                <input
                  type="text"
                  value={approxDistance}
                  onChange={(e) => setApproxDistance(e.target.value)}
                  className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                />
              </FormFieldRow>
            </div>
          )}

          {/* TAB 3: ADMIN CONFIGURATIONS (Screen 3 - Selected Subcategory Form) */}
          {topTab === "admin_configurations" && (
            <div className="space-y-3.5 max-w-4xl text-xs">
              {adminSub === "operations" && (
                <>
                  <FormFieldRow label="Marshal For Routes">
                    <YesNoRadio
                      name="marshalForRoutes"
                      value={marshalForRoutes}
                      onChange={setMarshalForRoutes}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Enable Multi Driver">
                    <YesNoRadio
                      name="enableMultiDriver"
                      value={enableMultiDriver}
                      onChange={setEnableMultiDriver}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Trip End Cutoff Time for Vehicle Change">
                    <input
                      type="text"
                      value={tripEndCutoff}
                      onChange={(e) => setTripEndCutoff(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Save Seat for Marshal">
                    <YesNoRadio
                      name="saveSeatForMarshal"
                      value={saveSeatForMarshal}
                      onChange={setSaveSeatForMarshal}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Transfer Employees Between Routes">
                    <YesNoRadio
                      name="transferEmployees"
                      value={transferEmployees}
                      onChange={setTransferEmployees}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Allowed Trip Days">
                    <input
                      type="text"
                      value={allowedTripDays}
                      onChange={(e) => setAllowedTripDays(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Transfer Employees Between Routes Time Limit">
                    <input
                      type="text"
                      value={transferEmployeesTimeLimit}
                      onChange={(e) => setTransferEmployeesTimeLimit(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>
                </>
              )}

              {adminSub === "attendance" && (
                <>
                  <FormFieldRow label="Auto Punch In on Boarding">
                    <YesNoRadio
                      name="autoPunchIn"
                      value={autoPunchIn}
                      onChange={setAutoPunchIn}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Allow QR Code Attendance">
                    <YesNoRadio
                      name="allowQrAttendance"
                      value={allowQrAttendance}
                      onChange={setAllowQrAttendance}
                    />
                  </FormFieldRow>
                </>
              )}

              {adminSub === "auto_trip_start" && (
                <>
                  <FormFieldRow label="Enable Auto Trip Start">
                    <YesNoRadio
                      name="autoTripStart"
                      value={autoTripStart}
                      onChange={setAutoTripStart}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Auto Start Buffer Time">
                    <input
                      type="text"
                      value={autoStartBuffer}
                      onChange={(e) => setAutoStartBuffer(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Auto Start On First Geofence Exit">
                    <YesNoRadio
                      name="autoStartGeofenceExit"
                      value={autoStartGeofenceExit}
                      onChange={setAutoStartGeofenceExit}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Auto End Trip When Final Stop Reached">
                    <YesNoRadio
                      name="autoEndTripFinalStop"
                      value={autoEndTripFinalStop}
                      onChange={setAutoEndTripFinalStop}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Auto End Buffer Time">
                    <input
                      type="text"
                      value={autoEndBuffer}
                      onChange={(e) => setAutoEndBuffer(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>
                </>
              )}

              {adminSub === "tripsheets" && (
                <>
                  <FormFieldRow label="Generate Digital Tripsheet">
                    <YesNoRadio
                      name="digitalTripsheet"
                      value={digitalTripsheet}
                      onChange={setDigitalTripsheet}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Mandatory Driver Signature">
                    <YesNoRadio
                      name="driverSignature"
                      value={driverSignature}
                      onChange={setDriverSignature}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Print Passenger Manifest">
                    <YesNoRadio
                      name="printManifest"
                      value={printManifest}
                      onChange={setPrintManifest}
                    />
                  </FormFieldRow>
                </>
              )}

              {adminSub === "booking_restrictions" && (
                <>
                  <FormFieldRow label="Restrict Bookings to Assigned Office">
                    <YesNoRadio
                      name="restrictAssignedOffice"
                      value={restrictAssignedOffice}
                      onChange={setRestrictAssignedOffice}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Max Active Bookings Per Employee">
                    <input
                      type="text"
                      value={maxActiveBookings}
                      onChange={(e) => setMaxActiveBookings(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Cutoff Hours for Admin Cancellations">
                    <input
                      type="text"
                      value={adminCancelCutoff}
                      onChange={(e) => setAdminCancelCutoff(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Allow Cross-Branch Booking">
                    <YesNoRadio
                      name="crossBranchBooking"
                      value={crossBranchBooking}
                      onChange={setCrossBranchBooking}
                    />
                  </FormFieldRow>
                </>
              )}

              {adminSub === "manage_bookings" && (
                <div className="py-8 text-center text-xs text-muted-foreground italic">
                  No configuration options for this category.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: EMPLOYEE APP CONFIGURATIONS (Screen 4 - Selected Subcategory Form) */}
          {topTab === "employee_app_configurations" && (
            <div className="space-y-3.5 max-w-4xl text-xs">
              {employeeAppSub === "booking_features" && (
                <>
                  <FormFieldRow label="Radius Shuttle Visibility Mts">
                    <input
                      type="text"
                      value={radiusVisibility}
                      onChange={(e) => setRadiusVisibility(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Office Geofence Mts">
                    <input
                      type="text"
                      value={officeGeofence}
                      onChange={(e) => setOfficeGeofence(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Enable Interoffice">
                    <YesNoRadio
                      name="enableInteroffice"
                      value={enableInteroffice}
                      onChange={setEnableInteroffice}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Walk to Station Time">
                    <YesNoRadio
                      name="showWalkTime"
                      value={showWalkTime}
                      onChange={setShowWalkTime}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Seat Availability">
                    <YesNoRadio
                      name="showSeatAvailability"
                      value={showSeatAvailability}
                      onChange={setShowSeatAvailability}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Seat Number on Ticket">
                    <YesNoRadio
                      name="showSeatNumber"
                      value={showSeatNumber}
                      onChange={setShowSeatNumber}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Start Time Instead Shift Time">
                    <YesNoRadio
                      name="startTimeInsteadShift"
                      value={startTimeInsteadShift}
                      onChange={setStartTimeInsteadShift}
                    />
                  </FormFieldRow>
                </>
              )}

              {employeeAppSub === "route_stop_display" && (
                <>
                  <FormFieldRow label="Display Live Shuttle Location">
                    <YesNoRadio
                      name="displayLiveLocation"
                      value={displayLiveLocation}
                      onChange={setDisplayLiveLocation}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Display ETAs at Upcoming Stops">
                    <YesNoRadio
                      name="displayEtas"
                      value={displayEtas}
                      onChange={setDisplayEtas}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Route Polyline on Map">
                    <YesNoRadio
                      name="showPolyline"
                      value={showPolyline}
                      onChange={setShowPolyline}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Stop Landmark Pictures">
                    <YesNoRadio
                      name="showLandmarks"
                      value={showLandmarks}
                      onChange={setShowLandmarks}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Enable Traffic Heatmap Overlay">
                    <YesNoRadio
                      name="trafficHeatmap"
                      value={trafficHeatmap}
                      onChange={setTrafficHeatmap}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Show Driver Rating to Passenger">
                    <YesNoRadio
                      name="showDriverRating"
                      value={showDriverRating}
                      onChange={setShowDriverRating}
                    />
                  </FormFieldRow>
                </>
              )}

              {employeeAppSub === "seat_selection" && (
                <>
                  <FormFieldRow label="Enable Interactive Seat Selection">
                    <YesNoRadio
                      name="interactiveSeats"
                      value={interactiveSeats}
                      onChange={setInteractiveSeats}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Reserve Front Seats for Women / Special Needs">
                    <YesNoRadio
                      name="reserveFrontSeats"
                      value={reserveFrontSeats}
                      onChange={setReserveFrontSeats}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Auto Allocate Next Best Seat">
                    <YesNoRadio
                      name="autoAllocateSeat"
                      value={autoAllocateSeat}
                      onChange={setAutoAllocateSeat}
                    />
                  </FormFieldRow>
                </>
              )}

              {employeeAppSub === "employee_booking_restrictions" && (
                <>
                  <FormFieldRow label="Booking Advance Window Days">
                    <input
                      type="text"
                      value={advanceWindowDays}
                      onChange={(e) => setAdvanceWindowDays(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Cancellation Cutoff Time">
                    <input
                      type="text"
                      value={cancellationCutoffMins}
                      onChange={(e) => setCancellationCutoffMins(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Maximum No-Show Penalty Days">
                    <input
                      type="text"
                      value={noShowPenaltyDays}
                      onChange={(e) => setNoShowPenaltyDays(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Allow Simultaneous Morning & Evening Bookings">
                    <YesNoRadio
                      name="simultaneousBookings"
                      value={simultaneousBookings}
                      onChange={setSimultaneousBookings}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Require Manager Approval for Special Shifts">
                    <YesNoRadio
                      name="managerApprovalSpecial"
                      value={managerApprovalSpecial}
                      onChange={setManagerApprovalSpecial}
                    />
                  </FormFieldRow>
                </>
              )}

              {employeeAppSub === "employee_communications" && (
                <>
                  <FormFieldRow label="Send Push Notification on Trip Dispatch">
                    <YesNoRadio
                      name="pushDispatch"
                      value={pushDispatch}
                      onChange={setPushDispatch}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Send SMS with Tracking Link">
                    <YesNoRadio
                      name="smsTracking"
                      value={smsTracking}
                      onChange={setSmsTracking}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Alert When Vehicle is 10 Mins Away">
                    <YesNoRadio
                      name="alert10MinsAway"
                      value={alert10MinsAway}
                      onChange={setAlert10MinsAway}
                    />
                  </FormFieldRow>
                </>
              )}

              {employeeAppSub === "booking_windows" && (
                <>
                  <FormFieldRow label="Morning Shift Booking Cutoff">
                    <input
                      type="time"
                      value={morningCutoff}
                      onChange={(e) => setMorningCutoff(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Evening Shift Booking Cutoff">
                    <input
                      type="time"
                      value={eveningCutoff}
                      onChange={(e) => setEveningCutoff(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Allow Emergency Ad-Hoc Bookings">
                    <YesNoRadio
                      name="emergencyBookings"
                      value={emergencyBookings}
                      onChange={setEmergencyBookings}
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Emergency Booking Lead Time">
                    <input
                      type="text"
                      value={emergencyLeadTime}
                      onChange={(e) => setEmergencyLeadTime(e.target.value)}
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground font-mono shadow-2xs focus:border-[#0089FF] focus:outline-none"
                    />
                  </FormFieldRow>

                  <FormFieldRow label="Weekend Booking Window Enabled">
                    <YesNoRadio
                      name="weekendBooking"
                      value={weekendBooking}
                      onChange={setWeekendBooking}
                    />
                  </FormFieldRow>
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ─── 4. HORIZONTAL DIVIDER (Matching VehicleDetailFormView) ─── */}
      <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

      {/* ─── 5. BOTTOM FOOTER BAR ─── */}
      <footer className="flex h-12 items-center justify-start gap-2.5 px-6 border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 select-none">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98"
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Save</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all cursor-pointer active:scale-98"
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
      </footer>
    </aside>
  </div>
  );
}
