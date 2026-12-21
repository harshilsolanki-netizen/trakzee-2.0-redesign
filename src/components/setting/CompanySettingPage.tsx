import React, { useState, useMemo, useEffect, useRef } from "react";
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
  Building2,
  FileSpreadsheet,
  FileText,
  Eye,
  EyeOff,
  Info,
  Upload,
  Shield,
  Sliders,
  KeyRound,
  Users,
  Layers,
  Globe,
  Mail,
  MessageSquare,
  Clock,
  Tag,
  PhoneCall,
  Bot,
  Share2,
  FileCheck,
  Lock,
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
import { BrandLogoUploader } from "@/components/chrome/BrandLogoUploader";
import { useBrandBranding } from "@/lib/useBrandBranding";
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

// ─── TYPES & DATA STRUCTURES ──────────────────────────────────────────────────
export type CompanyItem = {
  id: string;
  reseller: string;
  shortName: string;
  userName: string;
  email: string;
  mobileNumber: string;
  telephoneNumber: string;
  whatsappNumber: string;
  country: string;
  state: string;
  city: string;
  monthlySmsLimit: string;
  dailySmsLimit: string;
  lastLogin: string;
  userTimeZone: string;
  createdDate: string;
  status: "Active" | "Inactive";
  documentCount: number;
};

// ─── INITIAL MOCK DATA FROM SCREENSHOTS ─────────────────────────────────────────
export const INITIAL_COMPANIES: CompanyItem[] = [
  {
    id: "comp-1",
    reseller: "Abhishek Nair",
    shortName: "Larsen and turbo",
    userName: "abhisheknair.uffizio@gmail.com",
    email: "abhisheknair.uffizio@gmail.com",
    mobileNumber: "8866220792",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "surat",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "24-11-2026 02:55:37 PM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-2",
    reseller: "autosreseller",
    shortName: "autosrcompany",
    userName: "autosrcompany@yopmail.com",
    email: "autosrcompany@yopmail.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "27-11-2026 01:57:09 PM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-3",
    reseller: "Demo Reseller",
    shortName: "Uffizio Group",
    userName: "company@uffizio.com",
    email: "company@uffizio.com",
    mobileNumber: "84286513877",
    telephoneNumber: "--",
    whatsappNumber: "+9184286513877",
    country: "India",
    state: "Gujarat",
    city: "Valsad",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "25-11-2026 10:10:48 AM",
    userTimeZone: "Asia/Kolkata",
    createdDate: "24-11-2026 06:11:03 PM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-4",
    reseller: "ETSReseller",
    shortName: "ETSCompany",
    userName: "ETSCompany@gmail.com",
    email: "ETSCompany@gmail.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "28-11-2026 11:50:28 AM",
    userTimeZone: "Asia/Kolkata",
    createdDate: "24-11-2026 12:28:29 PM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-5",
    reseller: "Priya Vachhani",
    shortName: "CommuteX",
    userName: "commutex@ets.com",
    email: "commutex@ets.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "26-11-2026 11:25:20 AM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-6",
    reseller: "Priya Vachhani",
    shortName: "Rego",
    userName: "rego@ets.com",
    email: "rego@ets.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "26-11-2026 11:28:52 AM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-7",
    reseller: "Shifa Ajmeri",
    shortName: "Bighit",
    userName: "bighit@gmail.com",
    email: "bighit@gmail.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "24-11-2026 04:45:53 PM",
    status: "Active",
    documentCount: 0,
  },
  {
    id: "comp-8",
    reseller: "Shifa Ajmeri",
    shortName: "Hybe",
    userName: "hybe@gmail.com",
    email: "hybe@gmail.com",
    mobileNumber: "--",
    telephoneNumber: "--",
    whatsappNumber: "--",
    country: "India",
    state: "Gujarat",
    city: "--",
    monthlySmsLimit: "--",
    dailySmsLimit: "--",
    lastLogin: "--",
    userTimeZone: "Asia/Kolkata",
    createdDate: "24-11-2026 04:37:23 PM",
    status: "Active",
    documentCount: 0,
  },
];

export const ADMIN_OPTIONS = [
  "autosradmin",
  "admin",
  "superadmin",
  "demo-admin",
  "uffizio-admin",
];

export const RESELLER_OPTIONS = [
  "autosreseller",
  "Abhishek Nair",
  "Demo Reseller",
  "ETSReseller",
  "Priya Vachhani",
  "Shifa Ajmeri",
  "Global Partner Network",
];

export const WHATSAPP_CODE_OPTIONS = [
  "+91 (India)",
  "+1 (USA)",
  "+44 (UK)",
  "+971 (UAE)",
  "+61 (Australia)",
  "+65 (Singapore)",
];

export const COMPANY_CONFIG_TABS = [
  // Group 1: Form & text field area tabs first
  { id: "my-account", label: "My Account", icon: Building2 },
  { id: "user-setting", label: "User Setting", icon: Users },
  { id: "data-access", label: "Data Access", icon: Layers },
  { id: "email", label: "Email", icon: Mail },
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "ivr", label: "IVR", icon: PhoneCall },
  { id: "chatbot", label: "ChatBot", icon: Bot },
  { id: "authentication", label: "Authentication", icon: KeyRound },

  // Group 2: Tables & comprehensive information tabs second
  { id: "screen-access", label: "Screen Access", icon: Sliders },
  { id: "map", label: "Map", icon: Globe },
  { id: "document", label: "Document", icon: FileCheck },
  { id: "shift", label: "Shift", icon: Clock },
  { id: "rule", label: "Rule", icon: Shield },
  { id: "rename-label", label: "Rename Label", icon: Tag },
  { id: "social-media-api", label: "Social Media API", icon: Share2 },
  { id: "sso", label: "SSO (Single Sign On)", icon: Lock },
] as const;

export type CompanyConfigTabId = typeof COMPANY_CONFIG_TABS[number]["id"];

export const USER_SETTING_DROPDOWN_OPTIONS = {
  timeZone: [
    "UTC+05:30 - Asia/Kolkata",
    "UTC+00:00 - UTC",
    "UTC-05:00 - America/New_York",
    "UTC-08:00 - America/Los_Angeles",
    "UTC+01:00 - Europe/London",
    "UTC+04:00 - Asia/Dubai",
    "UTC+08:00 - Asia/Singapore",
  ],
  dateFormat: ["dd-MM-yyyy", "yyyy-MM-dd", "MM/dd/yyyy", "dd/MM/yyyy"],
  timeFormat: ["12-Hour", "24-Hour"],
  weekStartDay: ["SUN", "MON", "SAT"],
  areaMeasurement: ["Acres", "Hectares", "Square Meters", "Square Kilometers", "Square Feet"],
  unitOfDistance: ["Kilometer", "Mile"],
  reportFilterBasedOn: ["Object Name", "IMEI Number", "Object Group", "Device Type"],
  mobileDashboardType: ["Advanced", "Standard", "Simple"],
  coordinateType: ["Latitude/Longitude", "Degrees Minutes Seconds (DMS)", "UTM"],
  setStartupScreen: ["Default", "Dashboard", "Live Tracking", "Alert", "Reports"],
  preferredCurrencyUnit: ["Select Preferred Currency Unit", "USD ($)", "EUR (€)", "INR (₹)", "GBP (£)", "AED (د.إ)"],
  unitOfFuel: ["Liter", "Gallon (US)", "Gallon (UK)"],
  fuelEconomyScaling: ["Direct", "Inverse"],
  preferredFillDrainLocation: ["Start Location", "End Location", "Both"],
  tirePressureUnit: ["PSI", "Bar", "kPa"],
  tollFeesConsideration: ["Object Type", "Axle Count", "Weight"],
  gpsDataHandling: ["All Data", "Filtered Data", "Interpolated"],
  notification: ["Both", "Web", "Mobile", "None"],
  driverConsiderationBasedOn: ["RFID", "iButton", "Driver Key", "Manual"],
};

export const DATA_ACCESS_OPTIONS = {
  alert: ["All", "Critical", "High", "Medium", "Low", "None"],
  timeZoneRights: ["All", "Specific", "None"],
  simProvider: ["All", "Airtel", "Vodafone", "Jio", "AT&T", "None"],
  defaultLanguage: ["English", "Spanish", "French", "German", "Hindi", "Arabic"],
  reportFieldDisplay: ["All Fields Visible", "Essential Fields Only", "Custom"],
};

export const SMS_GATEWAY_OPTIONS = ["Custom", "Twilio", "AWS SNS", "Msg91"];

export const IVR_OPTIONS = {
  gateway: ["Custom", "Twilio", "Plivo", "Exotel"],
  provider: ["Twilio", "Asterisk", "Exotel"],
};

export const AUTH_OPTIONS = {
  requiredFor: ["--Select--", "All Users", "Admin Only", "Custom Users"],
};

export const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Arab Emirates",
  "Thailand",
  "Indonesia",
  "United Kingdom",
  "Germany",
  "Australia",
];

export const STATE_OPTIONS: Record<string, string[]> = {
  India: ["Gujarat", "Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Rajasthan", "Telangana"],
  "United States": ["California", "Texas", "Florida", "New York", "Illinois"],
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah"],
  Thailand: ["Bangkok", "Chiang Mai", "Phuket"],
  Indonesia: ["Jakarta", "West Java", "Bali"],
};

export const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "UTC+00:00",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
];

export const COMPANY_SEARCH_FIELDS = [
  { id: "all", label: "All fields" },
  { id: "reseller", label: "Reseller" },
  { id: "shortName", label: "Short Name" },
  { id: "userName", label: "User Name" },
  { id: "email", label: "Email" },
  { id: "mobileNumber", label: "Mobile Number" },
  { id: "country", label: "Country" },
  { id: "city", label: "City" },
  { id: "status", label: "Status" },
];

export const DEFAULT_COMPANY_COLUMNS: ColumnConfigItem[] = [
  { id: "reseller", label: "RESELLER", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "shortName", label: "SHORT NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "userName", label: "USER NAME", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "email", label: "EMAIL", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "mobileNumber", label: "MOBILE NUMBER", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "telephoneNumber", label: "TELEPHONE NUMBER", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "whatsappNumber", label: "WHATSAPP CONTACT NUMBER", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "country", label: "COUNTRY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "state", label: "STATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
  { id: "city", label: "CITY", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 9 },
  { id: "monthlySmsLimit", label: "MONTHLY SMS LIMIT", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 10 },
  { id: "dailySmsLimit", label: "DAILY SMS LIMIT", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 11 },
  { id: "lastLogin", label: "LAST LOGIN", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "desc", originalIndex: 12 },
  { id: "userTimeZone", label: "USER TIME ZONE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 13 },
  { id: "createdDate", label: "CREATED DATE", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "desc", originalIndex: 14 },
  { id: "status", label: "STATUS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 15 },
  { id: "documentCount", label: "DOCUMENT", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 16 },
];

export function CompanySettingPage() {
  const { isSingle } = useLayoutMode();
  const [companies, setCompanies] = useState<CompanyItem[]>(INITIAL_COMPANIES);
  const [searchField, setSearchField] = useState("all");
  const selectedSearchFieldLabel =
    COMPANY_SEARCH_FIELDS.find((f) => f.id === searchField)?.label || "All fields";
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState<number>(20);
  const [pageSizeOpen, setPageSizeOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isFavorite, setIsFavorite] = useState(false);

  // Sorting state
  const [sortColumn, setSortColumn] = useState<string>("reseller");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Drawer state for Add/Edit Company
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyItem | null>(null);

  // Column settings modal
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("trakzee_company_columns_v1");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.columns?.length) return parsed;
        }
      } catch {}
    }
    return {
      columns: DEFAULT_COMPANY_COLUMNS,
      frozenColumnsCount: 1,
      detailDownloadMode: "multiple",
      detailScreenSetting: "summary",
    };
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("trakzee_company_columns_v1", JSON.stringify(columnSettings));
    }
  }, [columnSettings]);

  const activeColumns = useMemo(() => {
    return (columnSettings.columns || DEFAULT_COMPANY_COLUMNS).filter((c) => c.showable);
  }, [columnSettings.columns]);

  // Handlers
  const handleSort = (colId: string) => {
    if (sortColumn === colId) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(colId);
      setSortDirection("asc");
    }
  };

  const handleOpenAdd = () => {
    setEditingCompany(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (item: CompanyItem) => {
    setEditingCompany(item);
    setDrawerOpen(true);
  };

  const handleCopyCompany = (item: CompanyItem) => {
    const copyItem: CompanyItem = {
      ...item,
      id: `comp-${Date.now()}`,
      shortName: `${item.shortName} (Copy)`,
      createdDate: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }) + " 12:00:00 PM",
    };
    setCompanies((prev) => [copyItem, ...prev]);
    toast.success(`Copied company "${item.shortName}" as "${copyItem.shortName}"`);
  };

  const handleDeleteCompany = (id: string) => {
    const item = companies.find((c) => c.id === id);
    if (!item) return;
    if (window.confirm(`Are you sure you want to delete "${item.shortName}"?`)) {
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast.success(`Company "${item.shortName}" deleted`);
    }
  };

  const handleSaveCompany = (itemData: Partial<CompanyItem>) => {
    if (editingCompany) {
      setCompanies((prev) =>
        prev.map((c) => (c.id === editingCompany.id ? ({ ...c, ...itemData } as CompanyItem) : c))
      );
      toast.success(`Company "${itemData.shortName}" updated successfully`);
    } else {
      const newItem: CompanyItem = {
        id: `comp-${Date.now()}`,
        reseller: itemData.reseller || "Demo Reseller",
        shortName: itemData.shortName || "New Company",
        userName: itemData.userName || "user@example.com",
        email: itemData.email || "user@example.com",
        mobileNumber: itemData.mobileNumber || "--",
        telephoneNumber: itemData.telephoneNumber || "--",
        whatsappNumber: itemData.whatsappNumber || "--",
        country: itemData.country || "India",
        state: itemData.state || "Gujarat",
        city: itemData.city || "--",
        monthlySmsLimit: itemData.monthlySmsLimit || "--",
        dailySmsLimit: itemData.dailySmsLimit || "--",
        lastLogin: "--",
        userTimeZone: itemData.userTimeZone || "Asia/Kolkata",
        createdDate: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }) + " 12:00:00 PM",
        status: itemData.status || "Active",
        documentCount: 0,
      };
      setCompanies((prev) => [newItem, ...prev]);
      toast.success(`Company "${newItem.shortName}" added successfully`);
    }
    setDrawerOpen(false);
  };

  const handleResetTable = () => {
    setSearchQuery("");
    setSearchField("all");
    setSortColumn("reseller");
    setSortDirection("asc");
    setCurrentPage(1);
    toast.success("Table filters and search reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "#",
      "Reseller",
      "Short Name",
      "User Name",
      "Email",
      "Mobile Number",
      "Telephone Number",
      "WhatsApp Contact Number",
      "Country",
      "State",
      "City",
      "Monthly SMS Limit",
      "Daily SMS Limit",
      "Last Login",
      "User Time Zone",
      "Created Date",
      "Status",
      "Document",
    ];
    const rows = filteredCompanies.map((c, i) => [
      i + 1,
      `"${c.reseller}"`,
      `"${c.shortName}"`,
      `"${c.userName}"`,
      `"${c.email}"`,
      `"${c.mobileNumber}"`,
      `"${c.telephoneNumber}"`,
      `"${c.whatsappNumber}"`,
      `"${c.country}"`,
      `"${c.state}"`,
      `"${c.city}"`,
      `"${c.monthlySmsLimit}"`,
      `"${c.dailySmsLimit}"`,
      `"${c.lastLogin}"`,
      `"${c.userTimeZone}"`,
      `"${c.createdDate}"`,
      `"${c.status}"`,
      c.documentCount,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Companies_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported companies to CSV");
  };

  // Filtered & Sorted list
  const filteredCompanies = useMemo(() => {
    let list = [...companies];

    const q = searchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter((item) => {
        if (searchField === "reseller") return item.reseller.toLowerCase().includes(q);
        if (searchField === "shortName") return item.shortName.toLowerCase().includes(q);
        if (searchField === "userName") return item.userName.toLowerCase().includes(q);
        if (searchField === "email") return item.email.toLowerCase().includes(q);
        if (searchField === "mobileNumber") return item.mobileNumber.toLowerCase().includes(q);
        if (searchField === "country") return item.country.toLowerCase().includes(q);
        if (searchField === "city") return item.city.toLowerCase().includes(q);
        if (searchField === "status") return item.status.toLowerCase().includes(q);

        return (
          item.reseller.toLowerCase().includes(q) ||
          item.shortName.toLowerCase().includes(q) ||
          item.userName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.mobileNumber.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.state.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.userTimeZone.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      });
    }

    if (sortColumn) {
      list.sort((a, b) => {
        const valA = (a as any)[sortColumn] ?? "";
        const valB = (b as any)[sortColumn] ?? "";
        const comparison = String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: "base",
        });
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return list;
  }, [companies, searchQuery, searchField, sortColumn, sortDirection]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCompanies.slice(start, start + pageSize);
  }, [filteredCompanies, currentPage, pageSize]);

  const firstRecord = filteredCompanies.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastRecord = Math.min(currentPage * pageSize, filteredCompanies.length);

  // Common Toolbar Actions: Search dropdown combo + "+ Company" button + Settings gear
  const toolbarActions = (
    <div className="flex items-center gap-2.5 ml-auto shrink-0">
      {/* Field Search Combo */}
      <div className="relative flex h-8 items-center rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-background shadow-2xs focus-within:ring-2 focus-within:ring-[#0089FF]/20 focus-within:border-[#0089FF] transition-all overflow-hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title="Select specific column to search"
              className="flex h-full items-center gap-1 border-r border-[#DFE3EB] dark:border-slate-700 bg-muted/30 px-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0 select-none"
            >
              <span className="max-w-[76px] truncate">
                {searchField === "all" ? "All fields" : selectedSearchFieldLabel}
              </span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-64 w-48 overflow-y-auto text-xs p-1 rounded-lg border border-border/80 bg-popover/95 backdrop-blur-md shadow-lg z-50 select-none"
          >
            <DropdownMenuItem
              onClick={() => {
                setSearchField("all");
                setCurrentPage(1);
              }}
              className={cn(
                "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                searchField === "all"
                  ? "bg-muted font-semibold text-foreground"
                  : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium"
              )}
            >
              <span>All fields</span>
              {searchField === "all" && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 -mx-1" />
            {COMPANY_SEARCH_FIELDS.filter((f) => f.id !== "all").map((f) => {
              const isSelected = searchField === f.id;
              return (
                <DropdownMenuItem
                  key={f.id}
                  onClick={() => {
                    setSearchField(f.id);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm transition-colors select-none",
                    isSelected
                      ? "bg-muted font-semibold text-foreground"
                      : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium"
                  )}
                >
                  <span className="truncate">{f.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative flex items-center flex-1">
          <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={`Search in ${searchField === "all" ? "all fields" : selectedSearchFieldLabel.toLowerCase()}...`}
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

      {/* + Company Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98 select-none"
      >
        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Company</span>
      </button>

      {/* Column Settings Button */}
      <IconButton
        label="Column Settings"
        onClick={() => setColumnModalOpen(true)}
      >
        <Settings className="h-[18px] w-[18px] text-slate-800 dark:text-slate-200 group-hover:text-black dark:group-hover:text-white stroke-[2.2] transition-colors" />
      </IconButton>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px]">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
        {/* 1. Header & Utilities Bar (Unified single row in Single Mode to eliminate wasted space) */}
        {!isSingle ? (
          <>
            {/* Tab Strip */}
            <div className="relative flex items-end justify-between h-[45px] pt-[10px] px-0 select-none shrink-0 bg-[#F1F5F9] dark:bg-slate-950 rounded-tl-lg">
              {/* Baseline border that runs across the entire strip under inactive tabs */}
              <div className="absolute left-0 right-0 bottom-0 h-px bg-[#DFE3EB] dark:bg-slate-800 z-0" />

              {/* Tab bar list */}
              <div className="relative z-10 flex min-w-0 flex-1 items-end overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden h-full pl-[10px]">
                <div className="group relative flex shrink-0 cursor-pointer items-center gap-2 text-xs transition-all duration-150 select-none h-[35px] px-4 rounded-t-lg bg-white dark:bg-slate-900 border-t border-l border-r border-[#DFE3EB] dark:border-slate-800 text-slate-800 dark:text-white font-semibold mb-[-1px] z-20 shadow-2xs">
                  {/* Left Inverted Concave Fillet */}
                  <div className="absolute -left-[8px] bottom-0 w-[8px] h-[8px] overflow-hidden pointer-events-none z-20">
                    <svg className="w-full h-full" viewBox="0 0 8 8" fill="none">
                      <path
                        d="M 0 8 L 8 8 L 8 0 C 8 4.418 4.418 8 0 8 Z"
                        className="fill-white dark:fill-slate-900"
                      />
                      <path
                        d="M 0 8 C 4.418 8 8 4.418 8 0"
                        className="stroke-[#DFE3EB] dark:stroke-slate-800"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Right Inverted Concave Fillet */}
                  <div className="absolute -right-[8px] bottom-0 w-[8px] h-[8px] overflow-hidden pointer-events-none z-20">
                    <svg className="w-full h-full" viewBox="0 0 8 8" fill="none">
                      <path
                        d="M 8 8 L 0 8 L 0 0 C 0 4.418 3.582 8 8 8 Z"
                        className="fill-white dark:fill-slate-900"
                      />
                      <path
                        d="M 8 8 C 3.582 8 0 4.418 0 0"
                        className="stroke-[#DFE3EB] dark:stroke-slate-800"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Star Favorite Icon */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFavorite(!isFavorite);
                    }}
                    className="p-0.5 rounded transition-colors cursor-pointer shrink-0 text-slate-400 hover:text-amber-400"
                    title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  >
                    <Star
                      className={cn(
                        "h-3.5 w-3.5 transition-colors",
                        isFavorite ? "fill-amber-400 text-amber-400" : ""
                      )}
                    />
                  </button>

                  {/* Tab Title */}
                  <span className="truncate max-w-[180px] whitespace-nowrap text-xs font-semibold">
                    Company
                  </span>
                </div>
              </div>
            </div>

            {/* Tabbed Action Toolbar */}
            <div className="relative z-20 flex min-h-[48px] items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-2 shrink-0 select-none">
              <h2 className="text-[17px] font-semibold text-slate-900 dark:text-white tracking-tight">
                Company
              </h2>
              {toolbarActions}
            </div>
          </>
        ) : (
          /* SINGLE SCREEN MODE: Single unified header line exactly matching reference screenshot */
          <div className="relative z-20 flex min-h-[52px] items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-2 select-none shrink-0">
            {/* Left: Star Favorite + Title */}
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
                Company
              </h1>
            </div>

            {/* Right: Search + Add + Settings */}
            {toolbarActions}
          </div>
        )}

        {/* 3. Main Table Container with Horizontal and Vertical Scrolling */}
        <div className="flex-1 min-h-0 overflow-auto border-t border-[#DFE3EB] dark:border-slate-800 custom-scrollbar select-none">
          <table className="w-full border-collapse text-left text-xs text-slate-700 dark:text-slate-300">
            {/* Sticky Table Header */}
            <thead className="sticky top-0 z-20 bg-white dark:bg-slate-900 shadow-2xs border-b border-[#DFE3EB] dark:border-slate-800 select-none">
              <tr className="h-9">
                {/* Index Column */}
                <th className="w-12 px-3 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-900 shrink-0">
                  #
                </th>

                {/* Dynamic Visible Columns */}
                {activeColumns.map((col) => {
                  const isSorted = sortColumn === col.id;
                  return (
                    <th
                      key={col.id}
                      onClick={() => col.sortable && handleSort(col.id)}
                      className={cn(
                        "px-3.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap bg-white dark:bg-slate-900",
                        col.sortable && "cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors"
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col.label}</span>
                        {col.sortable && (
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
                        )}
                      </div>
                    </th>
                  );
                })}

                {/* Actions Header */}
                <th className="sticky right-0 z-30 w-24 px-3 text-center text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-white dark:bg-slate-900 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)] dark:shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.3)]">
                  ACTIONS
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 font-medium">
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={activeColumns.length + 2}
                    className="h-44 text-center text-xs text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Building2 className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                      <span>No companies found matching your criteria</span>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((company, index) => {
                  const globalIdx = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={company.id}
                      className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      {/* Row Index */}
                      <td className="w-12 px-3 text-center text-xs text-slate-500 dark:text-slate-400 font-medium shrink-0">
                        {globalIdx}
                      </td>

                      {/* Dynamic Columns Rendering */}
                      {activeColumns.map((col) => {
                        return (
                          <td
                            key={col.id}
                            className="px-3.5 py-2 text-xs whitespace-nowrap text-slate-700 dark:text-slate-300"
                          >
                            {renderCellContent(company, col.id, handleOpenEdit)}
                          </td>
                        );
                      })}

                      {/* Actions Column (Sticky Right) */}
                      <td className="sticky right-0 z-10 px-3 py-2 text-center bg-white dark:bg-slate-900 group-hover:bg-slate-50/80 dark:group-hover:bg-slate-800/50 transition-colors shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)] dark:shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.3)] shrink-0">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Edit */}
                          <button
                            type="button"
                            title="Edit Company"
                            onClick={() => handleOpenEdit(company)}
                            className="p-1 rounded text-slate-400 hover:text-[#0089FF] hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>

                          {/* Copy */}
                          <button
                            type="button"
                            title="Copy Company"
                            onClick={() => handleCopyCompany(company)}
                            className="p-1 rounded text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            title="Delete Company"
                            onClick={() => handleDeleteCompany(company.id)}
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

        {/* Horizontal divider with 20px space from left and right */}
        <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

        {/* Standard Application Bottom Frame with Centered HubSpot-Style Pagination & Operations */}
        <footer className="flex h-11 items-center justify-between px-5 bg-white dark:bg-slate-900 shrink-0 select-none">
          {/* Left: Total records */}
          <div className="flex items-center min-w-[140px]">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums select-none">
              {filteredCompanies.length.toLocaleString()} records
            </span>
          </div>

          {/* Center: Pagination */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Prev */}
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors px-1.5 py-1 rounded"
            >
              <ChevronLeft className="h-3.5 w-3.5 stroke-[2.2]" />
              <span>Prev</span>
            </button>

            {/* Page numbers */}
            <div className="flex items-center gap-0.5 sm:gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isActive = p === currentPage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={cn(
                      "h-6 min-w-[24px] px-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center",
                      isActive
                        ? "border border-slate-400 dark:border-slate-500 bg-transparent text-slate-900 dark:text-white font-bold"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800",
                    )}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            {/* Next */}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors px-1.5 py-1 rounded"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5 stroke-[2.2]" />
            </button>

            {/* Page Size Selector */}
            <div className="ml-1 sm:ml-2">
              <Popover open={pageSizeOpen} onOpenChange={setPageSizeOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white cursor-pointer select-none transition-colors px-1.5 py-1 rounded bg-transparent border-0 hover:bg-slate-100 dark:hover:bg-slate-800",
                      pageSizeOpen && "bg-slate-100 dark:bg-slate-800 text-black dark:text-white",
                    )}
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
                        "flex w-full items-center justify-between px-2.5 py-1.5 text-xs rounded-sm cursor-pointer transition-colors text-left select-none",
                        pageSize === s ? "bg-muted font-semibold text-foreground" : "text-foreground hover:bg-muted/80 hover:text-foreground font-medium",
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

          {/* Right: Other Operations */}
          <div className="flex items-center gap-2 min-w-[140px] justify-end">
            {/* Reset Table (Circular Icon Only) */}
            <button
              type="button"
              onClick={handleResetTable}
              className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-full border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-black dark:hover:text-white transition-all cursor-pointer active:scale-95"
              title="Reset Table"
            >
              <RotateCcw className="h-3.5 w-3.5 stroke-[2.2]" />
            </button>

            {/* Download CSV (Label and Icon) */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex h-7.5 items-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-black dark:hover:text-white transition-all cursor-pointer active:scale-98"
              title="Download CSV"
            >
              <Download className="h-3.5 w-3.5 stroke-[2.2]" />
              <span>Download</span>
            </button>
          </div>
        </footer>
      </div>

      {/* 5. Right Slide-over Add/Edit Company Drawer */}
      <CompanyDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        company={editingCompany}
        onSave={handleSaveCompany}
      />

      {/* 6. Column Configuration Modal */}
      <ColumnConfigModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        settings={columnSettings}
        onSave={(newSettings) => {
          setColumnSettings(newSettings);
          try {
            localStorage.setItem("trakzee_company_columns_v1", JSON.stringify(newSettings));
          } catch {}
          setColumnModalOpen(false);
          toast.success("Column settings updated");
        }}
        defaultColumns={DEFAULT_COMPANY_COLUMNS}
        title="Column Setting"
      />
    </div>
  );
}

// ─── CELL CONTENT RENDERER ─────────────────────────────────────────────────────
function renderCellContent(
  company: CompanyItem,
  colId: string,
  onEdit: (c: CompanyItem) => void
) {
  switch (colId) {
    case "reseller":
      return (
        <span
          onClick={() => onEdit(company)}
          className="text-[#0089FF] font-semibold hover:underline cursor-pointer"
        >
          {company.reseller}
        </span>
      );
    case "shortName":
      return <span className="font-semibold text-foreground">{company.shortName}</span>;
    case "userName":
      return <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{company.userName}</span>;
    case "email":
      return <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{company.email}</span>;
    case "status":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold",
            company.status === "Active"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              company.status === "Active" ? "bg-emerald-500" : "bg-slate-400"
            )}
          />
          <span>{company.status}</span>
        </span>
      );
    case "documentCount":
      return (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400">
          {company.documentCount}
        </span>
      );
    default:
      return <span>{(company as any)[colId] ?? "--"}</span>;
  }
}

// ─── ADD / EDIT COMPANY RIGHT SLIDE-OVER DRAWER (16 TABS & STRICT 32PX / H-8 HEIGHT) ─────
function CompanyDrawer({
  open,
  onClose,
  company,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  company: CompanyItem | null;
  onSave: (data: Partial<CompanyItem>) => void;
}) {
  const tabContainerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<CompanyConfigTabId>("my-account");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [moreTabsOpen, setMoreTabsOpen] = useState(false);

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showRetypePassword, setShowRetypePassword] = useState(false);

  // Tab 1: My Account Form State (matching reference screenshots)
  const [admin, setAdmin] = useState("autosradmin");
  const [reseller, setReseller] = useState("autosreseller");
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("Gujarat");
  const [shortName, setShortName] = useState("");
  const [userName, setUserName] = useState("");
  const [confirmUsername, setConfirmUsername] = useState("");
  const [shareEmail, setShareEmail] = useState(false);
  const [shareSms, setShareSms] = useState(false);
  const [logoFile, setLogoFile] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [enableSecurityPin, setEnableSecurityPin] = useState(false);
  const [passwordRecoveryEmail, setPasswordRecoveryEmail] = useState("");
  const [helpDeskEmail, setHelpDeskEmail] = useState("");
  const [helpDeskTelephone, setHelpDeskTelephone] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [whatsappCountryCode, setWhatsappCountryCode] = useState("+91 (India)");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [city, setCity] = useState("");

  const [zipCode, setZipCode] = useState("");
  const [street1, setStreet1] = useState("");
  const [street2, setStreet2] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [faxNumber, setFaxNumber] = useState("");
  const [gstin, setGstin] = useState("");
  const [panNo, setPanNo] = useState("");
  const [dataStorage, setDataStorage] = useState("90");

  const [defaultTariffPlan, setDefaultTariffPlan] = useState(false);
  const [customisationPrivileges, setCustomisationPrivileges] = useState(false);
  const [aiChatBot, setAiChatBot] = useState(false);
  const [crm, setCrm] = useState(false);

  // Tab 3: User Setting Form State (matching Images 2-7)
  const [userTimeZone, setUserTimeZone] = useState("UTC+05:30 - Asia/Kolkata");
  const [dateFormat, setDateFormat] = useState("dd-MM-yyyy");
  const [timeFormat, setTimeFormat] = useState("12-Hour");
  const [weekStartDay, setWeekStartDay] = useState("SUN");
  const [areaMeasurement, setAreaMeasurement] = useState("Acres");
  const [unitOfDistance, setUnitOfDistance] = useState("Kilometer");
  const [userStatus, setUserStatus] = useState<"Active" | "Inactive">("Active");
  const [showDefaultFilterOption, setShowDefaultFilterOption] = useState<"On" | "Off">("On");
  const [reportFilterBasedOn, setReportFilterBasedOn] = useState("Object Name");
  const [showWatermark, setShowWatermark] = useState(true);
  const [smoothLiveTracking, setSmoothLiveTracking] = useState(false);
  const [allowUnregisteredRfidDriver, setAllowUnregisteredRfidDriver] = useState(false);
  const [restrictChangePassword, setRestrictChangePassword] = useState(false);
  const [forcefullyFirstLoginPasswordChange, setForcefullyFirstLoginPasswordChange] = useState(false);
  const [immobilization, setImmobilization] = useState(true);
  const [immobilizationViaParkingMode, setImmobilizationViaParkingMode] = useState(false);
  const [door, setDoor] = useState(false);
  const [webAccess, setWebAccess] = useState<"All" | "None" | "Specific">("All");
  const [mobileAccess, setMobileAccess] = useState<"All" | "None" | "Specific">("All");
  const [singleModeLogin, setSingleModeLogin] = useState(false);
  const [uploadLogo, setUploadLogo] = useState(false);
  const { branding: companyBranding, setBranding: setCompanyBranding } = useBrandBranding();
  const [uploadObjectLogo, setUploadObjectLogo] = useState(true);
  const [objectListSettings, setObjectListSettings] = useState(true);
  const [objectTooltipSettings, setObjectTooltipSettings] = useState(true);
  const [showSosPopup, setShowSosPopup] = useState(true);
  const [sosAcknowledgement, setSosAcknowledgement] = useState(true);
  const [mobileDashboardType, setMobileDashboardType] = useState("Advanced");
  const [coordinateType, setCoordinateType] = useState("Latitude/Longitude");
  const [sleepModeDuration, setSleepModeDuration] = useState("0");
  const [setStartupScreen, setSetStartupScreen] = useState("Default");
  const [preferredCurrencyUnit, setPreferredCurrencyUnit] = useState("");
  const [unitOfFuel, setUnitOfFuel] = useState("Liter");
  const [fuelEconomyScaling, setFuelEconomyScaling] = useState("Direct");
  const [preferredFillDrainLocation, setPreferredFillDrainLocation] = useState("Start Location");
  const [tirePressureUnit, setTirePressureUnit] = useState("PSI");
  const [tollFeesConsideration, setTollFeesConsideration] = useState("Object Type");
  const [gpsDataHandling, setGpsDataHandling] = useState("All Data");
  const [elock, setElock] = useState(false);
  const [elockRequestedBy, setElockRequestedBy] = useState(false);
  const [notification, setNotification] = useState("Both");
  const [webNotificationSound, setWebNotificationSound] = useState("");
  const [driverConsiderationBasedOn, setDriverConsiderationBasedOn] = useState("RFID");
  const [mobileReportTabular, setMobileReportTabular] = useState(true);
  const [mobileReportCard, setMobileReportCard] = useState(true);
  const [allowMessaging, setAllowMessaging] = useState(false);
  const [showPerformanceBar, setShowPerformanceBar] = useState(false);
  const [videoPlaybackFileDuration, setVideoPlaybackFileDuration] = useState("1");

  // Tab 4: Screen Access State
  const [screenAccessProjects, setScreenAccessProjects] = useState<Record<string, boolean>>({
    "Roster Management": true,
  });
  const [screenAccessModuleGroups, setScreenAccessModuleGroups] = useState<Record<string, boolean>>({
    Dashboard: true,
    Tracking: true,
    Reports: true,
    Settings: true,
  });
  const [screenAccessModules, setScreenAccessModules] = useState<Record<string, boolean>>({
    General: true,
    Shuttle: true,
  });
  const [screenAccessSubModules, setScreenAccessSubModules] = useState<Record<string, boolean>>({
    General: true,
  });
  const [screenAccessPerm, setScreenAccessPerm] = useState<"No Access" | "View" | "Modify" | "Add/Delete">("View");

  // Tab 5: Data Access State
  const [daAlert, setDaAlert] = useState("All");
  const [daTimeZoneRights, setDaTimeZoneRights] = useState("All");
  const [daSimProvider, setDaSimProvider] = useState("All");
  const [daDefaultLanguage, setDaDefaultLanguage] = useState("English");
  const [daOverrideAddress, setDaOverrideAddress] = useState(true);
  const [daShowCoverPage, setDaShowCoverPage] = useState(true);
  const [daContactDetailMasking, setDaContactDetailMasking] = useState(false);
  const [daReportFieldDisplay, setDaReportFieldDisplay] = useState("All Fields Visible");

  // Tab 7: Email State
  const [emailMethod, setEmailMethod] = useState<"SMTP" | "POST">("SMTP");
  const [emailFromAddress, setEmailFromAddress] = useState("");
  const [emailUsername, setEmailUsername] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailHost, setEmailHost] = useState("");
  const [emailOutgoingPort, setEmailOutgoingPort] = useState("");
  const [emailSmtpAuth, setEmailSmtpAuth] = useState(false);

  // Tab 8: SMS State
  const [smsGateway, setSmsGateway] = useState("Custom");
  const [smsGatewayType, setSmsGatewayType] = useState<"GET" | "POST">("GET");
  const [smsGatewayUrl, setSmsGatewayUrl] = useState("");
  const [smsMonthlyLimit, setSmsMonthlyLimit] = useState("");
  const [smsDailyLimit, setSmsDailyLimit] = useState("");

  // Tab 11: IVR State
  const [ivrGateway, setIvrGateway] = useState("Custom");
  const [ivrProvider, setIvrProvider] = useState("Twilio");
  const [ivrAccountSid, setIvrAccountSid] = useState("");
  const [ivrAccountToken, setIvrAccountToken] = useState("");
  const [ivrFromNumber, setIvrFromNumber] = useState("");
  const [showIvrToken, setShowIvrToken] = useState(false);

  // Tab 12: ChatBot State
  const [chatBotType, setChatBotType] = useState<"Custom">("Custom");
  const [chatBox, setChatBox] = useState(false);

  // Tab 15: Authentication State
  const [authRequiredFor, setAuthRequiredFor] = useState("--Select--");
  const [twoStepAuth, setTwoStepAuth] = useState(false);

  // Available states based on chosen country
  const currentStates = useMemo(() => {
    return STATE_OPTIONS[country] || ["Gujarat", "Maharashtra", "Delhi", "Other"];
  }, [country]);

  // Tab scroll check
  const checkScroll = () => {
    if (!tabContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = tabContainerRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  useEffect(() => {
    if (open) {
      setTimeout(checkScroll, 100);
    }
  }, [open]);

  useEffect(() => {
    const el = tabContainerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => checkScroll());
    observer.observe(el);
    return () => observer.disconnect();
  }, [open]);

  const handleScroll = (direction: "left" | "right") => {
    if (!tabContainerRef.current) return;
    const scrollAmount = direction === "left" ? -240 : 240;
    tabContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  const selectTab = (tabId: CompanyConfigTabId) => {
    setActiveTab(tabId);
    const tabEl = document.getElementById(`comp-tab-${tabId}`);
    if (tabEl && tabContainerRef.current) {
      tabEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setTimeout(checkScroll, 350);
    }
  };

  // Populate on company change or opening
  useEffect(() => {
    if (company) {
      setAdmin("autosradmin");
      setReseller(company.reseller || "autosreseller");
      setShortName(company.shortName || "");
      setUserName(company.userName || "");
      setConfirmUsername(company.userName || "");
      setCountry(company.country || "India");
      setState(company.state || "Gujarat");
      setMobileNumber(company.mobileNumber === "--" ? "" : company.mobileNumber);
      setHelpDeskEmail(company.email || "");
      setHelpDeskTelephone(company.telephoneNumber === "--" ? "" : company.telephoneNumber);
      setWhatsappNumber(company.whatsappNumber === "--" ? "" : company.whatsappNumber);
      setCity(company.city === "--" ? "" : company.city);
    } else {
      setAdmin("autosradmin");
      setReseller("autosreseller");
      setCountry("India");
      setState("Gujarat");
      setShortName("");
      setUserName("");
      setConfirmUsername("");
      setShareEmail(false);
      setShareSms(false);
      setPassword("");
      setRetypePassword("");
      setEnableSecurityPin(false);
      setPasswordRecoveryEmail("");
      setHelpDeskEmail("");
      setHelpDeskTelephone("");
      setMobileNumber("");
      setWhatsappCountryCode("+91 (India)");
      setWhatsappNumber("");
      setCity("");
      setZipCode("");
      setStreet1("");
      setStreet2("");
      setContactPerson("");
      setFaxNumber("");
      setGstin("");
      setPanNo("");
      setDataStorage("90");
      setDefaultTariffPlan(false);
      setCustomisationPrivileges(false);
      setAiChatBot(false);
      setCrm(false);
      setLogoFile(null);
    }
    if (open) {
      setActiveTab("my-account");
    }
  }, [company, open]);

  const handleReset = () => {
    if (company) {
      setAdmin("autosradmin");
      setReseller(company.reseller || "autosreseller");
      setShortName(company.shortName || "");
      setUserName(company.userName || "");
      setConfirmUsername(company.userName || "");
      setCountry(company.country || "India");
      setState(company.state || "Gujarat");
      setMobileNumber(company.mobileNumber === "--" ? "" : company.mobileNumber);
      setHelpDeskEmail(company.email || "");
      setHelpDeskTelephone(company.telephoneNumber === "--" ? "" : company.telephoneNumber);
      setWhatsappNumber(company.whatsappNumber === "--" ? "" : company.whatsappNumber);
      setCity(company.city === "--" ? "" : company.city);
      toast.info("Company form reset to original values");
    } else {
      setShortName("");
      setUserName("");
      setConfirmUsername("");
      setPassword("");
      setRetypePassword("");
      setPasswordRecoveryEmail("");
      setHelpDeskEmail("");
      setHelpDeskTelephone("");
      setMobileNumber("");
      setWhatsappNumber("");
      setCity("");
      setZipCode("");
      setStreet1("");
      setStreet2("");
      setContactPerson("");
      setFaxNumber("");
      setGstin("");
      setPanNo("");
      setDataStorage("90");
      setLogoFile(null);
      toast.info("Company form fields cleared");
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoFile(event.target?.result as string);
        toast.success("Logo uploaded successfully");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortName.trim()) {
      toast.error("Company Short Name is required");
      return;
    }
    if (!userName.trim()) {
      toast.error("User Name is required");
      return;
    }

    onSave({
      reseller,
      shortName: shortName.trim(),
      userName: userName.trim(),
      email: helpDeskEmail.trim() || userName.trim(),
      mobileNumber: mobileNumber.trim() || "--",
      telephoneNumber: helpDeskTelephone.trim() || "--",
      whatsappNumber: whatsappNumber.trim() || "--",
      country,
      state: state.trim() || "Gujarat",
      city: city.trim() || "--",
      status: "Active",
    });
  };

  const activeTabObj = COMPANY_CONFIG_TABS.find((t) => t.id === activeTab);

  // Dynamic adaptive width based on the information in the active tab
  const drawerWidthClass = useMemo(() => {
    switch (activeTab) {
      // Group 2: Tables & comprehensive information tabs (wider widths)
      case "screen-access":
        return "max-w-[1140px] lg:max-w-[1240px] xl:max-w-[1360px]";
      case "map":
        return "max-w-[1040px] lg:max-w-[1120px] xl:max-w-[1200px]";
      case "document":
        return "max-w-[960px] lg:max-w-[1040px] xl:max-w-[1120px]";
      case "shift":
      case "rule":
      case "rename-label":
      case "social-media-api":
      case "sso":
        return "max-w-[900px] lg:max-w-[980px] xl:max-w-[1040px]";

      // Group 1: Form & text field area tabs (steady, uniform form width)
      case "my-account":
      case "user-setting":
      case "data-access":
      case "email":
      case "sms":
      case "ivr":
      case "chatbot":
      case "authentication":
      default:
        return "max-w-[700px] sm:max-w-[740px] lg:max-w-[760px]";
    }
  }, [activeTab]);

  return (
    <>
      {/* Semi-transparent backdrop blur */}
      <div
        className={cn(
          "fixed inset-0 top-[45px] z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Right Drawer Panel with Adaptive Width based on Information */}
      <aside
        aria-hidden={!open}
        aria-label={company ? "Edit Company" : "Add Company"}
        className={cn(
          "fixed right-0 top-[45px] bottom-0 z-50 flex w-full flex-col border-l border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl transition-all duration-300 ease-out overflow-hidden select-none",
          drawerWidthClass,
          open ? "translate-x-0" : "pointer-events-none translate-x-full"
        )}
      >
        {/* Drawer Header matching Add Vehicle / Edit Vehicle standard from reference screenshots */}
        <header className="flex h-14 items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 px-6 bg-white dark:bg-slate-900 select-none shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
              {company ? "Edit Company" : "Add Company"}
            </h2>
            {company && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[#0089FF]/30 dark:border-blue-800 bg-[#0089FF]/10 text-[#0089FF] dark:text-blue-400">
                {company.shortName}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Close company drawer"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* 16 Tabs Bar with Chevron to indicate more tabs (positioned below the close button) */}
        <div className="relative border-b border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-6 shrink-0 select-none text-xs h-10 flex items-center">
          {/* Left scroll chevron if user has scrolled right */}
          {canScrollLeft && (
            <div className="absolute left-3 top-0 bottom-0 z-20 flex items-center pr-3 bg-gradient-to-r from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                aria-label="Previous tabs"
                title="Previous tabs"
                className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:text-[#0089FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 stroke-[2.2]" />
              </button>
            </div>
          )}

          {/* Scrollable tabs list */}
          <div
            ref={tabContainerRef}
            onScroll={checkScroll}
            className="flex-1 min-w-0 flex items-center gap-6 whitespace-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-7"
          >
            {COMPANY_CONFIG_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`comp-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTab(tab.id)}
                  className={cn(
                    "relative py-2.5 text-xs font-medium transition-colors cursor-pointer select-none whitespace-nowrap shrink-0",
                    isActive
                      ? "text-[#0089FF] font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  )}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0089FF] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Chevron positioned directly below the close button indicating more tabs */}
          <div className="absolute right-4 top-0 bottom-0 z-20 flex items-center pl-3 bg-gradient-to-l from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95">
            <button
              type="button"
              onClick={() => handleScroll("right")}
              aria-label="More tabs"
              title="More tabs"
              className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:text-[#0089FF] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body with Field-Beside-Value horizontal layout (Strict 32px height) */}
        <form
          id="company-form"
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4 custom-scrollbar text-xs"
        >
          {/* TAB 1: MY ACCOUNT (Complete field implementation matching Images 2-5) */}
          {activeTab === "my-account" && (
            <div className="space-y-4">
              {/* Top Section: First 4 Fields on Left + Upload Logo on Right (strictly aligned with fields below) */}
              <div className="flex gap-4 items-start">
                {/* Left Side: Top 4 Form Fields (exact same label width w-36 sm:w-44 and gap-4 as fields below) */}
                <div className="space-y-3.5">
                  {/* Admin * */}
                  <div className="flex items-center gap-4 min-h-[32px]">
                    <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                      Admin <span className="text-red-500 font-bold ml-0.5">*</span>
                    </label>
                    <div className="w-[300px] sm:w-[320px]">
                      <SelectDropdown
                        value={admin}
                        options={ADMIN_OPTIONS}
                        onChange={setAdmin}
                        placeholder="Select Admin"
                      />
                    </div>
                  </div>

                  {/* Reseller * */}
                  <div className="flex items-center gap-4 min-h-[32px]">
                    <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                      Reseller <span className="text-red-500 font-bold ml-0.5">*</span>
                    </label>
                    <div className="w-[300px] sm:w-[320px]">
                      <SelectDropdown
                        value={reseller}
                        options={RESELLER_OPTIONS}
                        onChange={setReseller}
                        placeholder="Select Reseller"
                      />
                    </div>
                  </div>

                  {/* Country * */}
                  <div className="flex items-center gap-4 min-h-[32px]">
                    <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                      Country <span className="text-red-500 font-bold ml-0.5">*</span>
                    </label>
                    <div className="w-[300px] sm:w-[320px]">
                      <SelectDropdown
                        value={country}
                        options={COUNTRY_OPTIONS}
                        onChange={(val) => {
                          setCountry(val);
                          setState(STATE_OPTIONS[val]?.[0] || "");
                        }}
                        placeholder="Select Country"
                      />
                    </div>
                  </div>

                  {/* State * */}
                  <div className="flex items-center gap-4 min-h-[32px]">
                    <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                      State <span className="text-red-500 font-bold ml-0.5">*</span>
                    </label>
                    <div className="w-[300px] sm:w-[320px]">
                      <SelectDropdown
                        value={state}
                        options={currentStates}
                        onChange={setState}
                        placeholder="Select State"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Side Upload Logo Box matching 4 rows height */}
                <div className="w-28 sm:w-32 shrink-0 pt-0.5">
                  <div className="relative group w-full h-[170px] rounded-xl border-2 border-dashed border-[#DFE3EB] dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 hover:border-[#0089FF] hover:bg-[#0089FF]/5 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer text-slate-500 hover:text-[#0089FF]">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    {logoFile ? (
                      <img src={logoFile} alt="Company Logo" className="w-full h-full object-contain p-2 rounded-xl" />
                    ) : (
                      <>
                        <div className="h-9 w-9 rounded-full bg-white dark:bg-slate-800 group-hover:bg-[#0089FF]/10 flex items-center justify-center transition-colors shadow-2xs border border-[#DFE3EB] dark:border-slate-700">
                          <Plus className="h-4 w-4 stroke-[2.5]" />
                        </div>
                        <span className="text-xs font-semibold tracking-tight">Upload</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Middle & Bottom Form Fields (Uniform max-w-[320px] width eliminating visual imbalance) */}
              <div className="space-y-3.5 pt-1">
                {/* Short Name * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Short Name <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      required
                      value={shortName}
                      onChange={(e) => setShortName(e.target.value)}
                      placeholder="Enter Short Name"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* User Name * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    User Name <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Use Email Address as Username."
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Confirm Username * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Confirm Username <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      required
                      value={confirmUsername}
                      onChange={(e) => setConfirmUsername(e.target.value)}
                      placeholder="Enter Confirm Username"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Share Credentials Via */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Share Credentials Via
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px] flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={shareEmail}
                        onChange={(e) => setShareEmail(e.target.checked)}
                        className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                      />
                      <span>Email</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={shareSms}
                        onChange={(e) => setShareSms(e.target.checked)}
                        className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                      />
                      <span>SMS</span>
                    </label>
                  </div>
                </div>

                {/* Password * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Password <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px] relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter Password"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 pr-16 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                    <div className="absolute right-2.5 flex items-center gap-1.5 text-slate-400">
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="hover:text-foreground transition-colors cursor-pointer"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <TooltipProvider delayDuration={150}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help hover:text-foreground transition-colors">
                              <Info className="h-3.5 w-3.5" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            Must contain minimum 8 characters, 1 uppercase, 1 number
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </div>

                {/* Retype Password * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Retype Password <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px] relative flex items-center">
                    <input
                      type={showRetypePassword ? "text" : "password"}
                      value={retypePassword}
                      onChange={(e) => setRetypePassword(e.target.value)}
                      placeholder="Enter Retype Password"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 pr-9 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRetypePassword(!showRetypePassword)}
                      className="absolute right-2.5 text-slate-400 hover:text-foreground transition-colors cursor-pointer"
                      title={showRetypePassword ? "Hide password" : "Show password"}
                    >
                      {showRetypePassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Enable Security Pin */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Enable Security Pin
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="checkbox"
                      checked={enableSecurityPin}
                      onChange={(e) => setEnableSecurityPin(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Password Recovery Email */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Password Recovery Email
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="email"
                      value={passwordRecoveryEmail}
                      onChange={(e) => setPasswordRecoveryEmail(e.target.value)}
                      placeholder="Enter Password Recovery Email"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Help Desk Email */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Help Desk Email
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="email"
                      value={helpDeskEmail}
                      onChange={(e) => setHelpDeskEmail(e.target.value)}
                      placeholder="Enter Help Desk Email"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Help Desk Telephone Number */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Help Desk Telephone Number
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="tel"
                      value={helpDeskTelephone}
                      onChange={(e) => setHelpDeskTelephone(e.target.value)}
                      placeholder="Enter Help Desk Telephone Number"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Mobile Number
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="Enter Mobile Number"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* WhatsApp Contact Number */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    WhatsApp Contact Number
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px] flex items-center gap-2">
                    <div className="w-36 shrink-0">
                      <SelectDropdown
                        value={whatsappCountryCode}
                        options={WHATSAPP_CODE_OPTIONS}
                        onChange={setWhatsappCountryCode}
                        placeholder="Code"
                      />
                    </div>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="Enter WhatsApp Contact Number"
                      className="h-8 flex-1 rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* City */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    City
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter City"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Zip - Code */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Zip - Code
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      placeholder="0"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* Street 1 */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Street 1
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={street1}
                      onChange={(e) => setStreet1(e.target.value)}
                      placeholder="Enter Street 1"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Street 2 */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Street 2
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={street2}
                      onChange={(e) => setStreet2(e.target.value)}
                      placeholder="Enter Street 2"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Contact Person */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Contact Person
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Enter Contact Person"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                    />
                  </div>
                </div>

                {/* Fax Number */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Fax Number
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={faxNumber}
                      onChange={(e) => setFaxNumber(e.target.value)}
                      placeholder="0"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* GSTIN */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    GSTIN
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="Enter GSTIN"
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium uppercase font-mono"
                    />
                  </div>
                </div>

                {/* PAN No. */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    PAN No.
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="text"
                      value={panNo}
                      onChange={(e) => setPanNo(e.target.value.toUpperCase())}
                      placeholder="Enter PAN No."
                      className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium uppercase font-mono"
                    />
                  </div>
                </div>

                {/* Data Storage * */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Data Storage <span className="text-red-500 font-bold ml-0.5">*</span>
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px] flex items-center gap-2">
                    <input
                      type="number"
                      required
                      value={dataStorage}
                      onChange={(e) => setDataStorage(e.target.value)}
                      placeholder="90"
                      className="h-8 w-32 rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                    />
                    <span className="text-xs text-muted-foreground font-medium">days</span>
                  </div>
                </div>

                {/* Default Tariff Plan */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Default Tariff Plan
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="checkbox"
                      checked={defaultTariffPlan}
                      onChange={(e) => setDefaultTariffPlan(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Customisation Privileges */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    Customisation Privileges
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="checkbox"
                      checked={customisationPrivileges}
                      onChange={(e) => setCustomisationPrivileges(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                  </div>
                </div>

                {/* AI ChatBot */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    AI ChatBot
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="checkbox"
                      checked={aiChatBot}
                      onChange={(e) => setAiChatBot(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                  </div>
                </div>

                {/* CRM */}
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-36 sm:w-44 text-left text-xs font-semibold text-foreground shrink-0">
                    CRM
                  </label>
                  <div className="w-full max-w-[300px] sm:max-w-[320px]">
                    <input
                      type="checkbox"
                      checked={crm}
                      onChange={(e) => setCrm(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RULE (Matching Image 1) */}
          {activeTab === "rule" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the company first to add rules.
              </div>

              {/* Table Header Bar matching Reference Screenshot */}
              <div className="rounded-md border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/3 text-left">RULE NAME</span>
                  <span className="flex-1 text-center">
                    VALID FROM <span className="text-red-500 font-bold ml-0.5">*</span>
                  </span>
                  <span className="w-16 text-right">EDIT</span>
                </div>
                <div className="py-12 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No rules assigned yet. Save the company first to add rules.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: USER SETTING (Matching Images 2-7) */}
          {activeTab === "user-setting" && (
            <div className="space-y-3.5">
              {/* 1. Time Zone */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Time Zone
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={userTimeZone}
                    options={USER_SETTING_DROPDOWN_OPTIONS.timeZone}
                    onChange={setUserTimeZone}
                    placeholder="Select Timezone"
                  />
                </div>
              </div>

              {/* 2. Date Format */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Date Format
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={dateFormat}
                    options={USER_SETTING_DROPDOWN_OPTIONS.dateFormat}
                    onChange={setDateFormat}
                    placeholder="Select Date Format"
                  />
                </div>
              </div>

              {/* 3. Time Format */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Time Format
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={timeFormat}
                    options={USER_SETTING_DROPDOWN_OPTIONS.timeFormat}
                    onChange={setTimeFormat}
                    placeholder="Select Time Format"
                  />
                </div>
              </div>

              {/* 4. Week Start Day */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Week Start Day
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={weekStartDay}
                    options={USER_SETTING_DROPDOWN_OPTIONS.weekStartDay}
                    onChange={setWeekStartDay}
                    placeholder="Select Week Start Day"
                  />
                </div>
              </div>

              {/* 5. Area Measurement */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Area Measurement
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={areaMeasurement}
                    options={USER_SETTING_DROPDOWN_OPTIONS.areaMeasurement}
                    onChange={setAreaMeasurement}
                    placeholder="Select Area Measurement"
                  />
                </div>
              </div>

              {/* 6. Unit Of Distance */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Unit Of Distance
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={unitOfDistance}
                    options={USER_SETTING_DROPDOWN_OPTIONS.unitOfDistance}
                    onChange={setUnitOfDistance}
                    placeholder="Select Distance Unit"
                  />
                </div>
              </div>

              {/* 7. User Status (Active / Inactive radio) */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  User Status
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-5">
                  {(["Active", "Inactive"] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="userStatus"
                        checked={userStatus === opt}
                        onChange={() => setUserStatus(opt)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 8. Show Default Filter Option (On / Off radio) */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Show Default Filter Option
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-5">
                  {(["On", "Off"] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="showDefaultFilterOption"
                        checked={showDefaultFilterOption === opt}
                        onChange={() => setShowDefaultFilterOption(opt)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 9. Report Filter Based On */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Report Filter Based On
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={reportFilterBasedOn}
                    options={USER_SETTING_DROPDOWN_OPTIONS.reportFilterBasedOn}
                    onChange={setReportFilterBasedOn}
                    placeholder="Select Filter Type"
                  />
                </div>
              </div>

              {/* 10. Show Watermark */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Show Watermark
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={showWatermark}
                    onChange={(e) => setShowWatermark(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 11. Smooth Live Tracking */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Smooth Live Tracking
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={smoothLiveTracking}
                    onChange={(e) => setSmoothLiveTracking(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 12. Allow Unregistered RFID Driver */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Allow Unregistered RFID Driver
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={allowUnregisteredRfidDriver}
                    onChange={(e) => setAllowUnregisteredRfidDriver(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 13. Restrict Change Password */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Restrict Change Password
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={restrictChangePassword}
                    onChange={(e) => setRestrictChangePassword(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 14. Forcefully First Login Password Change */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Forcefully First Login Password Change
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={forcefullyFirstLoginPasswordChange}
                    onChange={(e) => setForcefullyFirstLoginPasswordChange(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 15. Immobilization */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Immobilization
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={immobilization}
                    onChange={(e) => setImmobilization(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 16. Immobilization via parking mode */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Immobilization via parking mode
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={immobilizationViaParkingMode}
                    onChange={(e) => setImmobilizationViaParkingMode(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 17. Door */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Door
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={door}
                    onChange={(e) => setDoor(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 18. Web Access */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Web Access
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-5">
                  {(["All", "None", "Specific"] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="webAccess"
                        checked={webAccess === opt}
                        onChange={() => setWebAccess(opt)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 19. Mobile Access */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Mobile Access
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-5">
                  {(["All", "None", "Specific"] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="mobileAccess"
                        checked={mobileAccess === opt}
                        onChange={() => setMobileAccess(opt)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 20. Single Mode Login */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Single Mode Login
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={singleModeLogin}
                    onChange={(e) => setSingleModeLogin(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 21. Upload Logo */}
              <div className="space-y-3">
                <div className="flex items-center gap-4 min-h-[32px]">
                  <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                    Upload Logo
                  </label>
                  <div className="flex-1 min-w-0 flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={uploadLogo}
                      onChange={(e) => setUploadLogo(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                    <span className="text-[11px] text-muted-foreground">
                      Customize sidebar full logo (expanded) &amp; favicon icon (collapsed)
                    </span>
                  </div>
                </div>
                {uploadLogo && (
                  <div className="pl-0 sm:pl-44 lg:pl-52">
                    <BrandLogoUploader
                      compact
                      value={companyBranding}
                      onChange={setCompanyBranding}
                    />
                  </div>
                )}
              </div>

              {/* 22. Upload Object Logo */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Upload Object Logo
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={uploadObjectLogo}
                    onChange={(e) => setUploadObjectLogo(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 23. Object List Settings */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Object List Settings
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={objectListSettings}
                    onChange={(e) => setObjectListSettings(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 24. Object Tooltip Settings */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Object Tooltip Settings
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={objectTooltipSettings}
                    onChange={(e) => setObjectTooltipSettings(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 25. Show SOS Popup */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Show SOS Popup
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={showSosPopup}
                    onChange={(e) => setShowSosPopup(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 26. SOS Acknowledgement */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  SOS Acknowledgement
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={sosAcknowledgement}
                    onChange={(e) => setSosAcknowledgement(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 27. Mobile Dashboard Type */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Mobile Dashboard Type
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={mobileDashboardType}
                    options={USER_SETTING_DROPDOWN_OPTIONS.mobileDashboardType}
                    onChange={setMobileDashboardType}
                    placeholder="Select Dashboard Type"
                  />
                </div>
              </div>

              {/* 28. Coordinate Type */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Coordinate Type
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={coordinateType}
                    options={USER_SETTING_DROPDOWN_OPTIONS.coordinateType}
                    onChange={setCoordinateType}
                    placeholder="Select Coordinate Type"
                  />
                </div>
              </div>

              {/* 29. Sleep Mode Duration */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Sleep Mode Duration
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <input
                    type="number"
                    value={sleepModeDuration}
                    onChange={(e) => setSleepModeDuration(e.target.value)}
                    placeholder="0"
                    className="h-8 w-28 rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                  <span className="text-xs text-muted-foreground font-medium">Min</span>
                </div>
              </div>

              {/* 30. Set Startup Screen */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Set Startup Screen
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={setStartupScreen}
                    options={USER_SETTING_DROPDOWN_OPTIONS.setStartupScreen}
                    onChange={setSetStartupScreen}
                    placeholder="Select Startup Screen"
                  />
                </div>
              </div>

              {/* 31. Preferred Currency Unit */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Preferred Currency Unit
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={preferredCurrencyUnit}
                    options={USER_SETTING_DROPDOWN_OPTIONS.preferredCurrencyUnit}
                    onChange={setPreferredCurrencyUnit}
                    placeholder="Select Preferred Currency Unit"
                  />
                </div>
              </div>

              {/* 32. Unit of Fuel */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Unit of Fuel
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={unitOfFuel}
                    options={USER_SETTING_DROPDOWN_OPTIONS.unitOfFuel}
                    onChange={setUnitOfFuel}
                    placeholder="Select Fuel Unit"
                  />
                </div>
              </div>

              {/* 33. Fuel Economy Scaling */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Fuel Economy Scaling
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={fuelEconomyScaling}
                    options={USER_SETTING_DROPDOWN_OPTIONS.fuelEconomyScaling}
                    onChange={setFuelEconomyScaling}
                    placeholder="Select Scaling"
                  />
                </div>
              </div>

              {/* 34. Preferred Fill/Drain Location */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Preferred Fill/Drain Location
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={preferredFillDrainLocation}
                    options={USER_SETTING_DROPDOWN_OPTIONS.preferredFillDrainLocation}
                    onChange={setPreferredFillDrainLocation}
                    placeholder="Select Location"
                  />
                </div>
              </div>

              {/* 35. Tire Pressure Unit */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Tire Pressure Unit
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={tirePressureUnit}
                    options={USER_SETTING_DROPDOWN_OPTIONS.tirePressureUnit}
                    onChange={setTirePressureUnit}
                    placeholder="Select Tire Pressure Unit"
                  />
                </div>
              </div>

              {/* 36. Toll Fees Consideration */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Toll Fees Consideration
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={tollFeesConsideration}
                    options={USER_SETTING_DROPDOWN_OPTIONS.tollFeesConsideration}
                    onChange={setTollFeesConsideration}
                    placeholder="Select Toll Consideration"
                  />
                </div>
              </div>

              {/* 37. GPS Data Handling */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  GPS Data Handling
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={gpsDataHandling}
                    options={USER_SETTING_DROPDOWN_OPTIONS.gpsDataHandling}
                    onChange={setGpsDataHandling}
                    placeholder="Select GPS Handling"
                  />
                </div>
              </div>

              {/* 38. Elock */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Elock
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={elock}
                    onChange={(e) => setElock(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 39. Elock Requested By */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Elock Requested By
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={elockRequestedBy}
                    onChange={(e) => setElockRequestedBy(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 40. Notification */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Notification
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={notification}
                    options={USER_SETTING_DROPDOWN_OPTIONS.notification}
                    onChange={setNotification}
                    placeholder="Select Notification Mode"
                  />
                </div>
              </div>

              {/* 41. Web Notification Sound */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Web Notification Sound
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={webNotificationSound}
                    onChange={(e) => setWebNotificationSound(e.target.value)}
                    placeholder="Enter Web Notification Sound"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                  />
                </div>
              </div>

              {/* 42. Driver Consideration Based On */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Driver Consideration Based On
                </label>
                <div className="flex-1 min-w-0">
                  <SelectDropdown
                    value={driverConsiderationBasedOn}
                    options={USER_SETTING_DROPDOWN_OPTIONS.driverConsiderationBasedOn}
                    onChange={setDriverConsiderationBasedOn}
                    placeholder="Select Consideration"
                  />
                </div>
              </div>

              {/* 43. Mobile report view (Tabular, Card checkboxes) */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Mobile report view
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-foreground font-medium">
                    <input
                      type="checkbox"
                      checked={mobileReportTabular}
                      onChange={(e) => setMobileReportTabular(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                    <span>Tabular</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-foreground font-medium">
                    <input
                      type="checkbox"
                      checked={mobileReportCard}
                      onChange={(e) => setMobileReportCard(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                    />
                    <span>Card</span>
                  </label>
                </div>
              </div>

              {/* 44. Allow Messaging */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Allow Messaging
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={allowMessaging}
                    onChange={(e) => setAllowMessaging(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 45. Show Performance Bar */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Show Performance Bar
                </label>
                <div className="flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={showPerformanceBar}
                    onChange={(e) => setShowPerformanceBar(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* 46. Video Playback File Duration */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 leading-tight">
                  Video Playback File Duration
                </label>
                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <input
                    type="number"
                    value={videoPlaybackFileDuration}
                    onChange={(e) => setVideoPlaybackFileDuration(e.target.value)}
                    placeholder="1"
                    className="h-8 w-28 rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                  <span className="text-xs text-muted-foreground font-medium">Min</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SCREEN ACCESS (Matching User Reference Screenshot) */}
          {activeTab === "screen-access" && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Check whichever rights you want this account to start with — across as many projects as needed — saved together with the account when you hit Save.
              </p>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 overflow-hidden shadow-2xs bg-white dark:bg-slate-900">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-[#DFE3EB] dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      <th className="px-4 py-2.5">Project</th>
                      <th className="px-4 py-2.5">Module Group</th>
                      <th className="px-4 py-2.5">Module</th>
                      <th className="px-4 py-2.5">Sub Module</th>
                      <th className="px-4 py-2.5">NAME</th>
                      <th className="px-3 py-2.5 text-center">NO ACCESS</th>
                      <th className="px-3 py-2.5 text-center">VIEW</th>
                      <th className="px-3 py-2.5 text-center">MODIFY</th>
                      <th className="px-3 py-2.5 text-center">ADD/DELETE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE3EB] dark:divide-slate-800">
                    <tr className="align-top">
                      {/* Project Column */}
                      <td className="px-4 py-3 bg-slate-100/60 dark:bg-slate-800/40 border-r border-[#DFE3EB] dark:border-slate-800">
                        <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-foreground">
                          <input
                            type="checkbox"
                            checked={Boolean(screenAccessProjects["Roster Management"])}
                            onChange={(e) =>
                              setScreenAccessProjects((prev) => ({
                                ...prev,
                                "Roster Management": e.target.checked,
                              }))
                            }
                            className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                          />
                          <span>Roster Management</span>
                        </label>
                      </td>

                      {/* Module Group Column */}
                      <td className="px-4 py-3 border-r border-[#DFE3EB] dark:border-slate-800 space-y-2.5">
                        {["Dashboard", "Tracking", "Reports", "Settings"].map((mg) => (
                          <label key={mg} className="flex items-center gap-2 cursor-pointer select-none font-medium text-foreground">
                            <input
                              type="checkbox"
                              checked={Boolean(screenAccessModuleGroups[mg])}
                              onChange={(e) =>
                                setScreenAccessModuleGroups((prev) => ({
                                  ...prev,
                                  [mg]: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                            />
                            <span>{mg}</span>
                          </label>
                        ))}
                      </td>

                      {/* Module Column */}
                      <td className="px-4 py-3 border-r border-[#DFE3EB] dark:border-slate-800 space-y-2.5">
                        {["General", "Shuttle"].map((mod) => (
                          <label key={mod} className="flex items-center gap-2 cursor-pointer select-none font-medium text-foreground">
                            <input
                              type="checkbox"
                              checked={Boolean(screenAccessModules[mod])}
                              onChange={(e) =>
                                setScreenAccessModules((prev) => ({
                                  ...prev,
                                  [mod]: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                            />
                            <span>{mod}</span>
                          </label>
                        ))}
                      </td>

                      {/* Sub Module Column */}
                      <td className="px-4 py-3 border-r border-[#DFE3EB] dark:border-slate-800">
                        <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-foreground">
                          <input
                            type="checkbox"
                            checked={Boolean(screenAccessSubModules["General"])}
                            onChange={(e) =>
                              setScreenAccessSubModules((prev) => ({
                                ...prev,
                                General: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                          />
                          <span>General</span>
                        </label>
                      </td>

                      {/* NAME */}
                      <td className="px-4 py-3 border-r border-[#DFE3EB] dark:border-slate-800 font-medium text-foreground">
                        Dashboard
                      </td>

                      {/* Permissions Radios */}
                      {(["No Access", "View", "Modify", "Add/Delete"] as const).map((perm) => (
                        <td key={perm} className="px-3 py-3 text-center">
                          <input
                            type="radio"
                            name="screenAccessPerm"
                            checked={screenAccessPerm === perm}
                            onChange={() => setScreenAccessPerm(perm)}
                            className="h-4 w-4 text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: DATA ACCESS (Matching User Reference Screenshot) */}
          {activeTab === "data-access" && (
            <div className="space-y-3.5">
              {/* Alert * */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Alert <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={daAlert}
                    options={DATA_ACCESS_OPTIONS.alert}
                    onChange={setDaAlert}
                    placeholder="Select Alert"
                  />
                </div>
              </div>

              {/* Time Zone Rights */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Time Zone Rights
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={daTimeZoneRights}
                    options={DATA_ACCESS_OPTIONS.timeZoneRights}
                    onChange={setDaTimeZoneRights}
                    placeholder="Select Time Zone Rights"
                  />
                </div>
              </div>

              {/* SIM Provider * */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  SIM Provider <span className="text-red-500 font-bold ml-0.5">*</span>
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={daSimProvider}
                    options={DATA_ACCESS_OPTIONS.simProvider}
                    onChange={setDaSimProvider}
                    placeholder="Select SIM Provider"
                  />
                </div>
              </div>

              {/* Default Language */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Default Language
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={daDefaultLanguage}
                    options={DATA_ACCESS_OPTIONS.defaultLanguage}
                    onChange={setDaDefaultLanguage}
                    placeholder="Select Language"
                  />
                </div>
              </div>

              {/* Override Address on Location */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Override Address on Location
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={daOverrideAddress}
                    onChange={(e) => setDaOverrideAddress(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* Show Cover Page On Download */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Show Cover Page On Download
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={daShowCoverPage}
                    onChange={(e) => setDaShowCoverPage(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* Contact Detail Masking */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Contact Detail Masking
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={daContactDetailMasking}
                    onChange={(e) => setDaContactDetailMasking(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>

              {/* Report Field Display Setting */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Report Field Display Setting
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={daReportFieldDisplay}
                    options={DATA_ACCESS_OPTIONS.reportFieldDisplay}
                    onChange={setDaReportFieldDisplay}
                    placeholder="Select Display Setting"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: MAP (Matching User Reference Screenshot) */}
          {activeTab === "map" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the admin first to add maps.
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/6 text-left">MAP *</span>
                  <span className="w-1/4 text-left">WEB MAP KEY *</span>
                  <span className="w-1/5 text-left">MOBILE MAP KEY</span>
                  <span className="w-1/6 text-left">MAP PROJECT ID</span>
                  <span className="w-16 text-center">DEFAULT</span>
                  <span className="w-24 text-right">CONFIGURATION</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No maps configured.
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: EMAIL (Matching User Reference Screenshot) */}
          {activeTab === "email" && (
            <div className="space-y-3.5">
              {/* Method */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Method
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px] flex items-center gap-6">
                  {(["SMTP", "POST"] as const).map((m) => (
                    <label key={m} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="emailMethod"
                        checked={emailMethod === m}
                        onChange={() => setEmailMethod(m)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{m}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="text-xs text-muted-foreground pt-1 pb-1">
                Note : To use this service below all fields are mandatory.
              </div>

              {/* From Email Address */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  From Email Address
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="email"
                    value={emailFromAddress}
                    onChange={(e) => setEmailFromAddress(e.target.value)}
                    placeholder="Enter From Email Address"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                  />
                </div>
              </div>

              {/* Username */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Username
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={emailUsername}
                    onChange={(e) => setEmailUsername(e.target.value)}
                    placeholder="Enter Username"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Password
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="password"
                    value={emailPassword}
                    onChange={(e) => setEmailPassword(e.target.value)}
                    placeholder="Password"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                  />
                </div>
              </div>

              {/* Host */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Host
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={emailHost}
                    onChange={(e) => setEmailHost(e.target.value)}
                    placeholder="Enter Host"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium"
                  />
                </div>
              </div>

              {/* Outgoing port */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Outgoing port
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={emailOutgoingPort}
                    onChange={(e) => setEmailOutgoingPort(e.target.value)}
                    placeholder="Enter Outgoing port"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                </div>
              </div>

              {/* SMTP Authentication */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  SMTP Authentication
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={emailSmtpAuth}
                    onChange={(e) => setEmailSmtpAuth(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: SMS (Matching User Reference Screenshot) */}
          {activeTab === "sms" && (
            <div className="space-y-3.5">
              {/* SMS Gateway */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  SMS Gateway
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={smsGateway}
                    options={SMS_GATEWAY_OPTIONS}
                    onChange={setSmsGateway}
                    placeholder="Select Gateway"
                  />
                </div>
              </div>

              {/* Gateway Type */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Gateway Type
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px] flex items-center gap-6">
                  {(["GET", "POST"] as const).map((gt) => (
                    <label key={gt} className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                      <input
                        type="radio"
                        name="smsGatewayType"
                        checked={smsGatewayType === gt}
                        onChange={() => setSmsGatewayType(gt)}
                        className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                      />
                      <span>{gt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* SMS Gateway URL */}
              <div className="flex items-start gap-4 min-h-[64px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 pt-2">
                  SMS Gateway URL
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <textarea
                    rows={3}
                    value={smsGatewayUrl}
                    onChange={(e) => setSmsGatewayUrl(e.target.value)}
                    placeholder="Enter SMS Gateway URL"
                    className="w-full rounded-md border border-input/80 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium resize-none font-mono"
                  />
                </div>
              </div>

              {/* Example */}
              <div className="flex items-start gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 pt-1">
                  Example
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px] text-[11px] text-muted-foreground font-mono bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded border border-[#DFE3EB] dark:border-slate-800 break-all select-all">
                  http://exampelsmsurl.in/API/sms.php?username=username&password=password&from=senderid&to=(#to)&msg=(#msg)&type=1&(#tempid)
                </div>
              </div>

              {/* Variables */}
              <div className="flex items-start gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0 pt-1">
                  Variables
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px] text-xs text-muted-foreground space-y-1 font-mono">
                  <div>(#to) - Mobile Number</div>
                  <div>(#msg) - Message</div>
                  <div>(#tempid) - TemplateId</div>
                </div>
              </div>

              {/* Monthly SMS Limit */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Monthly SMS Limit
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={smsMonthlyLimit}
                    onChange={(e) => setSmsMonthlyLimit(e.target.value)}
                    placeholder="Enter Monthly SMS Limit"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                </div>
              </div>

              {/* Daily SMS Limit */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Daily SMS Limit
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={smsDailyLimit}
                    onChange={(e) => setSmsDailyLimit(e.target.value)}
                    placeholder="Enter Daily SMS Limit"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: SHIFT (Matching User Reference Screenshot) */}
          {activeTab === "shift" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the company first to add shifts.
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/3 text-left">SHIFT GROUP NAME</span>
                  <span className="w-1/3 text-center">VALID FROM *</span>
                  <span className="w-1/4 text-center">VALID TO</span>
                  <span className="w-16 text-right">EDIT</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No shifts assigned yet.
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: RENAME LABEL (Matching User Reference Screenshot) */}
          {activeTab === "rename-label" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground space-y-1 pt-0.5">
                <div>Note : Enter Labels in English Language</div>
                <div>Save the admin first to add label renames.</div>
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/2 text-left">ACTUAL NAME *</span>
                  <span className="w-1/2 text-left">NEW NAME *</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No label renames yet.
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: IVR (Matching User Reference Screenshot) */}
          {activeTab === "ivr" && (
            <div className="space-y-3.5">
              <div className="text-xs text-muted-foreground pt-0.5 pb-1">
                Note : To use this service below all fields are mandatory.
              </div>

              {/* IVR Gateway */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  IVR Gateway
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={ivrGateway}
                    options={IVR_OPTIONS.gateway}
                    onChange={setIvrGateway}
                    placeholder="Select Gateway"
                  />
                </div>
              </div>

              {/* Provider */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Provider
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={ivrProvider}
                    options={IVR_OPTIONS.provider}
                    onChange={setIvrProvider}
                    placeholder="Select Provider"
                  />
                </div>
              </div>

              {/* Account Sid */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Account Sid
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="text"
                    value={ivrAccountSid}
                    onChange={(e) => setIvrAccountSid(e.target.value)}
                    placeholder="Enter Account Sid"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                </div>
              </div>

              {/* Account Token */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Account Token
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px] relative flex items-center">
                  <input
                    type={showIvrToken ? "text" : "password"}
                    value={ivrAccountToken}
                    onChange={(e) => setIvrAccountToken(e.target.value)}
                    placeholder="••••••••"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 pr-9 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowIvrToken(!showIvrToken)}
                    className="absolute right-2.5 text-slate-400 hover:text-foreground transition-colors cursor-pointer"
                    title={showIvrToken ? "Hide token" : "Show token"}
                  >
                    {showIvrToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* From Number */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  From Number
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="tel"
                    value={ivrFromNumber}
                    onChange={(e) => setIvrFromNumber(e.target.value)}
                    placeholder="Enter From Number"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 shadow-2xs transition-all focus:border-[#0089FF] focus:outline-none focus:ring-2 focus:ring-[#0089FF]/20 font-medium font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: CHATBOT (Matching User Reference Screenshot) */}
          {activeTab === "chatbot" && (
            <div className="space-y-3.5">
              {/* ChatBot */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  ChatBot
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-foreground">
                    <input
                      type="radio"
                      name="chatBotType"
                      checked={chatBotType === "Custom"}
                      onChange={() => setChatBotType("Custom")}
                      className="accent-[#0089FF] h-4 w-4 cursor-pointer"
                    />
                    <span>Custom</span>
                  </label>
                </div>
              </div>

              {/* ChatBox */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-40 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  ChatBox
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={chatBox}
                    onChange={(e) => setChatBox(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 13: SOCIAL MEDIA API (Matching User Reference Screenshot) */}
          {activeTab === "social-media-api" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the admin first to add social media entries.
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/2 text-left">GATEWAY</span>
                  <span className="w-1/3 text-left">TYPE</span>
                  <span className="w-16 text-right">EDIT</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No social media API entries yet.
                </div>
              </div>
            </div>
          )}

          {/* TAB 14: DOCUMENT (Matching User Reference Screenshot) */}
          {activeTab === "document" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the company first to add documents.
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-1/4 text-left">DOCUMENT NAME *</span>
                  <span className="w-1/5 text-left">ISSUE DATE</span>
                  <span className="w-1/5 text-left">EXPIRY DATE</span>
                  <span className="w-1/5 text-left">UPLOAD DOCUMENT *</span>
                  <span className="w-20 text-right">DOWNLOAD</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No documents uploaded.
                </div>
              </div>
            </div>
          )}

          {/* TAB 15: AUTHENTICATION (Matching User Reference Screenshot) */}
          {activeTab === "authentication" && (
            <div className="space-y-3.5">
              {/* Authentication Required For */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-44 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  Authentication Required For
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <SelectDropdown
                    value={authRequiredFor}
                    options={AUTH_OPTIONS.requiredFor}
                    onChange={setAuthRequiredFor}
                    placeholder="--Select--"
                  />
                </div>
              </div>

              {/* 2 Step Authentication */}
              <div className="flex items-center gap-4 min-h-[32px]">
                <label className="w-44 sm:w-48 text-left text-xs font-semibold text-foreground shrink-0">
                  2 Step Authentication
                </label>
                <div className="w-full max-w-[300px] sm:max-w-[320px]">
                  <input
                    type="checkbox"
                    checked={twoStepAuth}
                    onChange={(e) => setTwoStepAuth(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-[#0089FF] focus:ring-[#0089FF]/20 accent-[#0089FF] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 16: SSO (SINGLE SIGN ON) (Matching User Reference Screenshot) */}
          {activeTab === "sso" && (
            <div className="space-y-4">
              <div className="text-xs text-muted-foreground pt-0.5">
                Save the admin first to configure SSO.
              </div>

              <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 overflow-hidden shadow-2xs">
                <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                  <span className="w-3/4 text-left">PROVIDER</span>
                  <span className="w-16 text-right">EDIT</span>
                </div>
                <div className="py-14 text-center text-xs text-muted-foreground border-t border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900">
                  No SSO providers configured.
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Horizontal divider */}
        <div className="mx-6 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

        {/* Action Buttons matching Reference Screenshots: Save (blue) & Refresh */}
        <footer className="flex h-14 items-center justify-between px-6 bg-white dark:bg-slate-900 shrink-0 select-none">
          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              form="company-form"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-background px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-[#0089FF]/40 transition-all cursor-pointer shadow-2xs active:scale-98"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span>Refresh</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shadow-2xs"
          >
            Cancel
          </button>
        </footer>
      </aside>
    </>
  );
}
